const paths={
  waves:'M2 7 Q5 3 9 7 T16 7 T23 7 M2 13 Q5 9 9 13 T16 13 T23 13 M2 19 Q5 15 9 19 T16 19 T23 19',
  map:'M3 5 9 3 15 5 21 3 V19 L15 21 9 19 3 21Z M9 3V19 M15 5V21',
  book:'M5 18V5Q5 3 7 3H20V21H7C3 21 3 17 7 17H20 M9 3V17 M12 7H17',
  save:'M4 3H16L21 8V21H3V3Z M8 3V10H16V3 M8 21V15H16V21',
  bag:'M4 19V11A8 8 0 0 1 20 11V19Q20 21 18 21H6Q4 21 4 19 M10 3V2H14V3 M8 21V14H16V21 M9 9H15',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1V3 M12 21V23 M1 12H3 M21 12H23 M4 4L6 6 M18 18L20 20 M4 20L6 18 M18 6L20 4',
  arrow:'M4 12H20 M14 6L20 12 14 18',close:'M6 6L18 18 M18 6L6 18',
  up:'M5 16 12 9 19 16',down:'M5 8 12 15 19 8',left:'M15 5 8 12 15 19',right:'M9 5 16 12 9 19'
};
export const svg=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>';
