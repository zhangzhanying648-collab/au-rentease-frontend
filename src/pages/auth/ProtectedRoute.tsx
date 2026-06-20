// import {Navigate} from "react-router-dom";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    // const token=localStorage.getItem('rentease_token');
    //
    // //如果本地没有token，重定向到login
    // if(!token){
    //     return <Navigate to="/login" replace/>;
    // }

    //如果有token，放行，允许其渲染子页面
    return <>{children}</>;
}