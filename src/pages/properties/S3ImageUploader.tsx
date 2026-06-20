import {type ChangeEvent, useEffect, useState} from "react";
import {propertyService} from "../../services/propertyService.ts";
import api from "../../services/api.ts";
import type {PropertyResponseVo} from "../../types/PropertyResponseVo.ts";

interface S3UploaderProps{
    currentKey: PropertyResponseVo | null;
    // 🌟 2. 这里的回调需要和父组件 handleS3UploadComplete 接收的 string[] 保持一致
    onUploadComplete: (objectKeys: string[]) => void;
}

export default function S3ImageUploader({ currentKey, onUploadComplete }: S3UploaderProps) {
    const [uploading, setUploading] = useState(false);
    const[previewUrl, setPreviewUrl] = useState('');

    // 🚀 核心修复机制：当组件再次打开，或者编辑老房源时，如果传入了现成的 Key，自动换取最新的 View URL
    useEffect(() => {
        const fetchInitialPreview = async () => {
// 🌟 3. 从 Vo 资产包中安全剥壳：拿到多图数组里面的第一张（主图）Key
            const firstImageKey = currentKey?.imageObjectKeys?.[0];
            if (firstImageKey) {
                try {
                    // 如果已经是完整的 http 链接则直接展示（防备后端存了完整链接的情况）
                    if (firstImageKey.startsWith("http")) {
                        setPreviewUrl(firstImageKey);
                        return;
                    }
                    // 拿着残留的或者编辑房源的 objectKey，去后端换取 LocalStack S3 的临时查看 URL
                    const viewUrlRes = await api.get("files/view-url", {
                        params: { objectKey: firstImageKey }
                    });
                    setPreviewUrl(viewUrlRes.data);
                } catch (err) {
                    console.error("加载初始 S3 预览图失败:", err);
                }
            } else {
                // 如果父组件的 key 清空了（比如新建房源），子组件的预览图也要清空
                setPreviewUrl('');
            }
        };

        fetchInitialPreview();
    }, [currentKey]); // 🌟 紧密监听这个 key 的状态变化


    const handleFileChange =async (e: ChangeEvent<HTMLInputElement>) => {
        const files=e.target.files;
        if(!files||files.length===0){
            return;
        }

        const targetFile=files[0];
        try {
            setUploading(true);

            //引爆双阶段直传
            const finalObjectKey = await propertyService.uploadFileToS3(targetFile);

            const viewUrlRes = await api.get("files/view-url", {
                params: {objectKey: finalObjectKey}
            });

            setPreviewUrl(viewUrlRes.data);

            // 🌟 4. 上传大功告成后，将最新的单个 Key 包裹成数组，完美投喂给大盘的 handleS3UploadComplete
            onUploadComplete([finalObjectKey]);

            alert("上传成功，资产已安全存入LocalStack桶");
        }catch(error){
            console.error("上传失败",error);
            alert("文件上传失败，请检查 LocalStack 容器状态及 CORS 跨域配置。");
        }finally{
            setUploading(false);
        }
    };

    return (
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-6">
                {/* 现代感毛玻璃图片预览区 */}
                <div className="w-32 h-32 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center relative">
                    {previewUrl ? (
                        <img src={previewUrl} alt="S3 Asset Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center text-slate-400">
                            <span className="text-2xl block">☁️</span>
                            <span className="text-[10px] uppercase font-bold tracking-wider">S3 Sandbox</span>
                        </div>
                    )}
                    {uploading && (
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center text-white text-xs font-black animate-pulse">
                            🚨 S3 PUSHING...
                        </div>
                    )}
                </div>

                {/* 唯美文件触发器 */}
                <div>
                    <label className="inline-block px-4 py-2.5 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-slate-900/10 transition-all">
                        {previewUrl ? "更换房源资产" : "选取文件直传 S3"}
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                            disabled={uploading}
                        />
                    </label>
                    <p className="text-[11px] text-slate-400 mt-2">绕过应用服务器，安全凭证直接握手 LocalStack S3。</p>
                </div>
            </div>
        </div>
    );
}

