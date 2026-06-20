import {useEffect, useState} from 'react';
import {PlusOutlined} from '@ant-design/icons';
import type {GetProp, UploadFile, UploadProps} from 'antd';
import {Image, Upload} from 'antd';
import api from "../../../../services/api.ts";
import {propertyService} from "../../../../services/propertyService.ts";
import type {PropertyResponseVo} from "../../../../types/PropertyResponseVo.ts";

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const getBase64 = (file: FileType): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });

interface S3UploaderProps{
    // 🌟 新增：允许父组件把当前的 imageUrl (S3 objectKey) 传进来
    //明确这里接收的就是存在数据库 image_url 字段里的 S3 ObjectKey
    currentKey: PropertyResponseVo | null;
    // 当文件彻底搞定，把独一无二的 objectKey 喂给父表单组件
    onUploadComplete: (objectKeys: string[]) => void;
}

// const ImageUploader: React.FC = ({ currentKey, onUploadComplete }: S3UploaderProps) => {
export default function ImageUploader({ currentKey, onUploadComplete }: S3UploaderProps) {
    const { imageObjectKeys = [] } = currentKey || {};

    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    // const[previewUrl, setPreviewUrl] = useState('');

    useEffect(() => {
        // 引入一个标志位，用来处理 React 异步并发竞态问题（Race Condition）
        let isMounted = true;

        const fetchInitialPreview = async () => {
            // 1. 如果 currentKey 压根没有，或者 imageObjectKeys 是空的，说明是新增房源模式或者状态被洗干净了
            if (!currentKey || !currentKey.imageObjectKeys || currentKey.imageObjectKeys.length === 0) {
                setFileList([]);
                return;
            }

            try {
                const mockImages: UploadFile[] = [];
                // 🌟 辅助拿到当前的房源真实 ID（如果是新增则兜底为 'new'）
                const recordId = currentKey?.property?.id || 'new';

                // 2. 依次去后端换取真实 URL
                for (let i = 0; i < imageObjectKeys.length; i++) {
                    const imageKey = imageObjectKeys[i];

                    const viewUrlRes = await api.get("files/view-url", {
                        params: { objectKey: imageKey }
                    });

                    mockImages.push({
                        // 🌟 完美纠正：在这里真正把 recordId 拼进 uid 中，确保全局唯一且与房源强绑定
                        uid: `old-image-${recordId}-${i}`,
                        name: `property_image_${i + 1}.jpg`,
                        status: 'done' as const,
                        url: viewUrlRes.data,
                        response: { objectKey: imageKey }
                    });
                }

                // 3. 只有当当前的异步调用依然有效、且没有被新一轮的点击覆盖时，才更新状态
                if (isMounted) {
                    setFileList(mockImages);
                }

            } catch (err) {
                console.error("加载初始 S3 预览图失败:", err);
            }
        };

        fetchInitialPreview();

        // 4. 销毁函数：当重新点击别的房源、currentKey 再次改变时，先把上一次没跑完的异步流作废掉，防止数据打架
        return () => {
            isMounted = false;
        };
    }, [currentKey]); // 🌟 紧密监听整个对象的地址变换



    const handlePreview = async (file: UploadFile) => {
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj as FileType);
        }

        setPreviewImage(file.url || (file.preview as string));
        setPreviewOpen(true);
    };

    const handleChange: UploadProps['onChange'] = ({fileList: newFileList}) =>{
        setFileList(newFileList);

        // 从当前留在列表里的所有图片中，提取出有效的 S3 Key 组成数组
        const currentKeys = newFileList
            .filter(file => file.status === 'done' && file.response)
            .map(file => file.response.objectKey as string);

        // 实时通知父组件表单
        onUploadComplete(currentKeys);
    }

    const handleUpload: UploadProps['customRequest'] = async (options) => {
        // const { file, onSuccess, onError, onProgress } = options;
        const { file, onSuccess, onError, onProgress } = options;

        try {
            // 1. 模拟一个开始上传的初始进度（让卡片上的小圈圈转起来）
            if (onProgress) {
                onProgress({ percent: 10 });
            }

            //引爆双阶段直传
            //形参是浏览器原生File对象，实参是Antd封装过的UploadFile对象。
            //UploadFile 是 antd 为了管理上传进度、状态（如 uid, status, percent 等）而特制的一个外壳对象。真正的原生 File 对象，其实被悄悄藏在 UploadFile 的 originFileObj 属性里面了。
            const finalObjectKey = await propertyService.uploadFileToS3(file as File);

            if (onProgress) {
                onProgress({ percent: 50 }); // 第一阶段：预签名加流式上传完成
            }

            const viewUrlRes = await api.get("files/view-url", {
                params: {objectKey: finalObjectKey}
            });

            if (onProgress) {
                onProgress({ percent: 100 }); // 第二阶段：获取完预览链接，彻底大功告成
            }


            if (onSuccess) {
                // 🌟 核心：将 finalObjectKey 注入到 response 中，这样 handleChange 就能抓到它
                onSuccess({ status: 'done', url: viewUrlRes.data, objectKey: finalObjectKey });
            }

            alert("上传成功，资产已安全存入LocalStack桶");
        }catch(error){
            console.error("上传失败",error);

            if (onError) {
                onError(error as Error);
            }

            alert("文件上传失败，请检查 LocalStack 容器状态及 CORS 跨域配置。");
        }
    };

    const uploadButton = (
        <button style={{border: 0, background: 'none'}} type="button">
            <PlusOutlined/>
            <div style={{marginTop: 8}}>Upload</div>
        </button>
    );

    return (
        <>
            <Upload
                // 关闭默认action动作，改为自定义手动上传
                // action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                customRequest={handleUpload}
                listType="picture-card"
                fileList={fileList}
                // maxCount={1}//目前限制最多上传一张图片
                onPreview={handlePreview}
                onChange={handleChange}
            >
                {/*目前限制最多上传一张图片*/}
                {fileList.length >= 5 ? null : uploadButton}
            </Upload>
            {previewImage && (
                <Image
                    styles={{root: {display: 'none'}}}
                    preview={{
                        open: previewOpen,
                        onOpenChange: (visible) => setPreviewOpen(visible),
                        afterOpenChange: (visible) => !visible && setPreviewImage(''),
                    }}
                    src={previewImage}
                />
            )}
        </>
    );
};

// export default ImageUploader;