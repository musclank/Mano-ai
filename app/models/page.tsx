import { ModelCatalog } from "@/components/model-catalog";
import { Sparkles } from "lucide-react";
export default function ModelsPage() {
 return <div className="models-page"><div className="models-heading"><div><div className="eyebrow"><span className="status-dot"/> EXPLORE THE ECOSYSTEM</div><h1>Models<span className="heading-period">.</span></h1><p>Find the right intelligence for every kind of work.</p></div><div className="catalog-count"><Sparkles size={15}/><span>Curated catalogue</span></div></div><ModelCatalog/></div>;
}