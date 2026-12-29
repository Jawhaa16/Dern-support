export default function PageHeader({ eyebrow, title, actions }) {
  return (
    <div className="page-header">
      <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}
