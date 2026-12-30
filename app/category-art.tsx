import { CookingPot } from "lucide-react";

export function CategoryArt({slug}: {slug: string}) {
  const peach = "var(--orange-light)";
  const light = "var(--teal-light)";
  const paper = "var(--paper)";
  let drawing;
  switch (slug) {
    case "breakfast":
      drawing = <>
        <ellipse cx="32" cy="47" rx="28" ry="7" fill={paper}/>
        {[36,29,22].map((y) => <g key={y} transform={"translate(0 " + y + ")"}>
          <path fill="#ffca83" d="M10 0v6c0 10 44 10 44 0V0Z"/>
          <ellipse cx="32" cy="0" rx="22" ry="8" fill="#ffe0a9"/>
        </g>)}
        <path d="M13 25q4-4 11-3l14-3q13 0 10 8l-1 9q-3 4-5 0v-7l-4 1v12q-3 4-5 0V30q-15-1-20-5Z" fill={peach}/>
        <path fill={paper} d="m24 17 11-3 7 4v4l-11 3-7-4Z"/>
        <path d="m24 17 7 4 11-3M31 21v4"/>
      </>;
      break;
    case "main-dishes":
      drawing = <>
        <path d="M28 19v-3a4 4 0 1 1 8 0v3" fill={peach}/>
        <path fill={paper} d="M8 42a24 24 0 1 1 48 0Z"/>
        <path fill={light} stroke="none" d="M39 20q15 7 5 21h11q-1-16-16-21"/>
        <path d="M15 36q2-8 10-11M4 42h56l-7 7H11Z" fill={peach}/>
        <path d="M14 15 9 10M20 11l-1-5M10 21l-5-1" stroke="var(--orange)"/>
      </>;
      break;
    case "salads-sides":
      drawing = <>
        <path fill={light} d="M17 37Q4 33 6 23q1-4 7-3 3-11 10-5 5-10 10-5 5 4 1 12 3-4 7 0 5-10 11-7 8 3 2 10 10 6-4 14Z"/>
        <path d="M27 31q-6-9-13-6m14-12 1 11m18-2 2 6" fill="none"/>
        <circle cx="22" cy="30" r="9" fill={peach}/>
        <circle cx="42" cy="31" r="7" fill={peach}/>
        <path fill="#ffe6a3" d="M27 32a12 12 0 0 1 24 0Z"/>
        <path d="m39 31-5-5m5 5 5-5"/>
        <path fill={paper} d="M5 32h54Q53 55 32 55T5 32Z"/>
        <path d="M8 39h48M14 46h36"/>
      </>;
      break;
    case "desserts":
      drawing = <>
        <path fill="#ffda99" d="M8 34 41 18q10 1 15 11v21L8 54Z"/>
        <path fill={paper} d="m8 42 48-4v6L8 48Z"/>
        <path fill="#ffb793" d="M8 34 41 18q13-1 15 11l-4 5-6-2-5 4-5-2-6 3-5-2-5 3-6-2-6 2Z"/>
        <path fill={paper} d="M26 27q-4-6 3-8-1-6 6-7l4 1q-1 6 6 6 6 3 2 7Z"/>
        <circle cx="34" cy="14" r="6" fill="#ff814e"/>
        <path d="M34 8q0-6 7-6"/>
      </>;
      break;
    default: return <CookingPot className="art" aria-hidden/>;
  }
  return <svg className="art" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{drawing}</svg>;
}
