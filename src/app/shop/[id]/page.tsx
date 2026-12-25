import ProductDetailsPage from "@/app/components/Shop/SingleProduct";

export default async function ProductDetails({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  return <ProductDetailsPage productId={id}/>;
}
