// Line icons on soft discs, drawn in a 64-unit frame.
const ink = "#33302b";
const discs = {
  Water: "#a9d3ea",
  Nourish: "#a3b978",
  Pet: "#dd7f88",
  Mist: "#b9d8d2",
  Play: "#ead78f",
  Backpack: "#ecd592",
  Shop: "#a3b978",
} as const;
const drawn = {
  Water: (
    <>
      <path d="M24 26H42V43Q42 46 39 46H27Q24 46 24 43Z" fill="#d3e9f4" />
      <path d="M24 39L13 27M10 29L16 23M42 29Q51 28 50 36Q49 42 42 41M26 26Q33 18 40 26" fill="none" />
    </>
  ),
  Mist: (
    <>
      <path d="M29 28H43V46Q43 49 40 49H32Q29 49 29 46Z" fill="#d3e9f4" />
      <path d="M33 28V22H39V28M39 22H29L27 18H40Q45 18 45 24M29 22L31 27" fill="none" />
      <path d="M21 16L17 14M21 20H16M21 24L17 26" fill="none" />
    </>
  ),
  Nourish: (
    <>
      <path d="M21 17H43L41 22Q45 32 42 47H22Q19 32 23 22Z" fill="#e6c98f" />
      <path d="M23 22H41" fill="none" />
      <path d="M25 28H39V41H25Z" fill="#f6ecd2" strokeWidth="1.4" />
      <path d="M32 39Q31 34 36 30Q38 36 32 39Q27 37 27 32Q32 33 32 39Z" fill="#6f9a4c" strokeWidth="1.4" />
    </>
  ),
  Pet: (
    <>
      <path d="M32 31C20 23 24 14 32 19C40 14 44 23 32 31Z" fill="#f0a3a6" />
      <path d="M13 40Q20 34 27 38H34Q38 39 35 42H28M35 42L46 36Q51 35 49 39L38 48Q34 50 28 48L13 47" fill="none" />
    </>
  ),
  Play: (
    <>
      <path d="M21 23Q26 21 29 24H35Q38 21 43 23Q49 27 50 41Q49 47 44 44L38 38H26L20 44Q15 47 14 41Q15 27 21 23Z" fill="#f7f4ec" />
      <path d="M23 28V34M20 31H26" fill="none" />
      <circle cx="39" cy="33" r="1.5" fill="#d9756f" strokeWidth="1" />
      <circle cx="43" cy="29" r="1.5" fill="#7fa3cf" strokeWidth="1" />
    </>
  ),
  Backpack: (
    <>
      <path d="M27 19Q27 13 32 13Q37 13 37 19" fill="none" />
      <path d="M44 32Q49 32 49 38V44H44M20 32Q15 32 15 38V44H20" fill="#c9743a" />
      <path d="M20 27Q20 18 28 18H36Q44 18 44 27V45Q44 48 41 48H23Q20 48 20 45Z" fill="#e58e4c" />
      <path d="M20 28L32 36L44 28" fill="none" />
      <circle cx="32" cy="35" r="2.6" fill="#f7dfb0" strokeWidth="1.4" />
    </>
  ),
  Shop: (
    <>
      <path d="M18 29H46V47H18Z" fill="#f4eee0" />
      <path d="M18 17H46L50 28Q46.5 33 43 28Q39.5 33 36 28Q32 33 28.5 28Q25 33 21 28Q17.5 33 14 28Z" fill="#f7f1e8" />
      <path d="M25 17H32V29Q30 31 28 28H21ZM39 17H46L50 28Q46 32 43 28H36Z" fill="#d2605c" strokeWidth="1" />
      <path d="M22 35H31V42H22ZM35 35H42V47H35Z" fill="#a9cfe0" strokeWidth="1.4" />
    </>
  ),
  drop: (
    <>
      <path d="M32 6C27 20 15 28 15 41A17 17 0 0 0 49 41C49 28 37 20 32 6Z" fill="#6f9fd8" stroke="#4674ad" />
      <path d="M22 40Q22 49 30 52" fill="none" stroke="#d6e8fa" strokeWidth="4" />
    </>
  ),
  sun: (
    <>
      <path d="M32 6V13M32 51V58M6 32H13M51 32H58M13.6 13.6L18.6 18.6M45.4 45.4L50.4 50.4M50.4 13.6L45.4 18.6M18.6 45.4L13.6 50.4" fill="none" stroke="#d99b3c" strokeWidth="6" />
      <circle cx="32" cy="32" r="13" fill="#f0b956" stroke="#d99b3c" />
    </>
  ),
  clover: (
    <>
      <path d="M33 34Q36 50 46 58" fill="none" stroke="#3f7a35" strokeWidth="5" />
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a + 45} 32 31)`}>
          <path d="M32 31C20 25 16 11 25 7Q30 5 32 11Q34 5 39 7C48 11 44 25 32 31Z" fill="#5fae4c" stroke="#357a30" />
          <path d="M32 27V16" fill="none" stroke="#b7e09a" strokeWidth="2.4" />
        </g>
      ))}
    </>
  ),
  seed: (
    <>
      <path d="M32 58Q30 42 33 30" fill="none" stroke="#5f8a3e" strokeWidth="5" />
      <path d="M32 34C12 34 6 22 6 10C24 8 34 18 32 34Z" fill="#86b45a" stroke="#4d7a36" />
      <path d="M33 30C32 14 42 6 58 7C59 22 50 31 33 30Z" fill="#a2c96c" stroke="#4d7a36" />
    </>
  ),
  flame: (
    <>
      <path d="M34 5C36 17 51 24 51 41A19 19 0 0 1 13 41C13 31 19 27 21 18Q27 21 28 27Q34 18 34 5Z" fill="#ec8a3c" stroke="#b9602a" />
      <path d="M32 33C34 40 41 41 41 48A9 9 0 0 1 23 48C23 42 30 40 32 33Z" fill="#fbd27a" stroke="none" />
    </>
  ),
  target: (
    <>
      <circle cx="30" cy="34" r="24" fill="#f7efe2" stroke="#b8483f" />
      <circle cx="30" cy="34" r="16" fill="#d9625a" stroke="none" />
      <circle cx="30" cy="34" r="8" fill="#f7efe2" stroke="none" />
      <path d="M30 34L52 12M46 6L46 18L58 18" fill="none" stroke="#5a4634" strokeWidth="4" />
    </>
  ),
  heart: (
    <>
      <path d="M32 55C4 36 9 12 23 12Q29 12 32 19Q35 12 41 12C55 12 60 36 32 55Z" fill="#d9625f" stroke="#b34745" />
      <path d="M17 28Q17 19 24 19" fill="none" stroke="#f7c3bd" strokeWidth="4" />
    </>
  ),
};

export function PocketIcon({ name }: { name: keyof typeof drawn }) {
  const disc = discs[name as keyof typeof discs];
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="pocketIcon">
      {disc && <circle cx="32" cy="32" r="32" fill={disc} />}
      <g
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {drawn[name]}
      </g>
    </svg>
  );
}
