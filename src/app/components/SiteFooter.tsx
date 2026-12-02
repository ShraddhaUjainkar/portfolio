import { data } from "@/lib/data";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>{data.footer.copyright}</span>
        <span>{data.footer.note}</span>
        <a href="#content">Back to top ↑</a>
      </div>
    </footer>
  );
}
