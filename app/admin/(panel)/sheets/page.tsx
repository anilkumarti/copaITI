import SheetImport from './SheetImport';

export const metadata = { title: 'Sheets import' };
export const maxDuration = 60;

// One-way import from a Google Sheet, with a preview. Nothing is saved until the admin says so.
export default function SheetsPage() {
  return (
    <>
      <div className="page-head">
        <div><h1>Import from Google Sheets</h1><div className="sub">See what is new, changed or wrong before anything is saved. The sheet itself is never changed.</div></div>
      </div>
      <SheetImport />
    </>
  );
}
