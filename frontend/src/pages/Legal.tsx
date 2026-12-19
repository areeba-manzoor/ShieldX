import { Download, Eye, FileText } from 'lucide-react';
import { privacyDocument, termsDocument, type LegalBlock, type LegalDocument } from '../content/legal';

/**
 * Renders the official legal document verbatim (see src/content/legal.ts).
 * The shared public navigation/footer come from PublicLayout in App.tsx.
 */
function Block({ block }: { block: LegalBlock }) {
  switch (block.kind) {
    case 'h1':
      return <h2 className="mt-12 text-xl font-extrabold tracking-tight break-words first:mt-0 sm:text-2xl">{block.text}</h2>;
    case 'h2':
      return <h3 className="mt-10 text-lg font-bold break-words">{block.text}</h3>;
    case 'h3':
      return <h4 className="mt-7 text-[15px] font-bold break-words text-[#E2E8F0]">{block.text}</h4>;
    case 'li':
      return (
        <li className="ml-5 list-disc leading-relaxed break-words text-[#94A3B8] marker:text-[#22D3EE]">
          {block.text}
        </li>
      );
    case 'table':
      return (
        <div className="mt-4 max-w-full overflow-x-auto rounded-xl border border-[#1E2C44]">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className={i === 0 ? 'bg-[#17243A] font-semibold text-[#F1F5F9]' : 'odd:bg-[#0D1423]'}>
                  {row.map((cell, j) => (
                    <td key={j} className="border-t border-[#1E2C44] px-4 py-3 align-top leading-relaxed break-words text-[#CBD5E1] first:border-t-0">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return (
        <p className="mt-3 leading-relaxed break-words whitespace-pre-line text-[#94A3B8]">{block.text}</p>
      );
  }
}

function LegalPage({ doc }: { doc: LegalDocument }) {
  // Group consecutive bullets into one list for correct semantics.
  const rendered: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = (key: string) => {
    if (bullets.length) {
      rendered.push(
        <ul key={key} className="mt-3 space-y-2">
          {bullets.map((b) => <Block key={b} block={{ kind: 'li', text: b }} />)}
        </ul>,
      );
      bullets = [];
    }
  };
  doc.blocks.forEach((block, i) => {
    if (block.kind === 'li') { bullets.push(block.text); return; }
    flush(`ul-${i}`);
    rendered.push(<Block key={i} block={block} />);
  });
  flush('ul-end');

  const [coverTitle, coverSubtitle, coverProduct, coverMeta, ...coverRest] = doc.cover;
  const textOf = (b?: LegalBlock) => (b && b.kind !== 'table' ? b.text : '');

  return (
    <section className="sx-page-enter mx-auto w-full max-w-3xl min-w-0 px-4 py-12 sm:px-6 sm:py-16">
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">
        <FileText size={14} aria-hidden /> Legal
      </p>
      <h1 className="sx-display mt-4 break-words">{doc.title}</h1>
      <p className="mt-3 text-sm font-semibold tracking-wide break-words text-[#CBD5E1]">
        {textOf(coverTitle)} — {textOf(coverSubtitle).replace(/\n/g, ' ')}
      </p>
      <p className="mt-1 text-sm break-words text-[#94A3B8]">{textOf(coverProduct)}</p>
      <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-line text-[#94A3B8]">{textOf(coverMeta)}</p>

      <div className="mt-6 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap">
        <a href={doc.pdfPath} target="_blank" rel="noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-[#3B82F6] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white transition duration-150 hover:bg-[#2563EB]">
          <Eye size={15} aria-hidden /> View original PDF
        </a>
        <a href={doc.docxPath} download
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#2B3D5C] bg-[#17243A] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-[#F1F5F9] transition duration-150 hover:border-[#3B82F6] hover:bg-[#1B2C47]">
          <Download size={15} aria-hidden /> Download original document
        </a>
      </div>

      <div className="mt-10 border-t border-[#1E2C44] pt-8">
        {coverRest.map((block, i) => <Block key={`cover-${i}`} block={block} />)}
      </div>
      <div className="mt-4">{rendered}</div>
    </section>
  );
}

export function Terms() { return <LegalPage doc={termsDocument} />; }
export function Privacy() { return <LegalPage doc={privacyDocument} />; }
