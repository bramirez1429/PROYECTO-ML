import { commonText } from '../../config/common';

export default function ComingSoon({ title }: { title: string }) {
  return (
    <section className="content-card coming-soon">
      <h2>{title}</h2>
      <p>{commonText.comingSoon}</p>
    </section>
  );
}
