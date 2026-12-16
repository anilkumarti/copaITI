// Why two mocks, or two exam shifts, are not compared mark for mark.
export default function MockNote() {
  return (
    <details className="plain-fold">
      <summary>Why your real marks may change after the exam</summary>
      <p>
        If the exam runs in more than one shift, one paper can be harder than another. The board then adjusts (normalises) the marks,
        so candidates from a harder shift do not lose out. Your final marks can be a little above or below the number of questions you got right.
      </p>
      <p>So use your mock scores to see your own progress and your weak sections. They cannot tell you a cut-off or a rank.</p>
    </details>
  );
}
