import { ResetPasswordForm } from "../../components/auth/AuthForms";
export default async function ResetPasswordPage({params}:{params:Promise<{token:string}>}){const {token}=await params;return <ResetPasswordForm token={token}/>;}
