import AdminRecordDetails from "@/app/admin/ui/AdminRecordDetails";

export default async function AdminRecordPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  return <AdminRecordDetails type={type} id={id} />;
}
