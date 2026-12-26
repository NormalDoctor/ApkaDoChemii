// Układ okresowy: symbol, nazwa, masa atomowa [u], elektroujemność.
// Wartości dla najczęstszych pierwiastków jak w arkuszu rejonowym MKO 2024/2025.
const D = `H Wodór 1.0 2.2|He Hel 4.0 -|Li Lit 6.9 1.0|Be Beryl 9.0 1.5|B Bor 10.8 2.0|C Węgiel 12.0 2.6|N Azot 14.0 3.0|O Tlen 16.0 3.4|F Fluor 19.0 4.0|Ne Neon 20.2 -|Na Sód 23.0 0.9|Mg Magnez 24.3 1.3|Al Glin 27.0 1.6|Si Krzem 28.1 1.9|P Fosfor 31.0 2.2|S Siarka 32.1 2.6|Cl Chlor 35.5 3.2|Ar Argon 40.0 -|K Potas 39.1 0.8|Ca Wapń 40.1 1.0|Sc Skand 45.0 1.4|Ti Tytan 47.9 1.5|V Wanad 50.9 1.6|Cr Chrom 52.0 1.7|Mn Mangan 54.9 1.6|Fe Żelazo 55.9 1.8|Co Kobalt 58.9 1.9|Ni Nikiel 58.7 1.9|Cu Miedź 63.6 1.9|Zn Cynk 65.4 1.7|Ga Gal 69.7 1.8|Ge German 72.6 2.0|As Arsen 74.9 2.2|Se Selen 79.0 2.6|Br Brom 79.9 3.0|Kr Krypton 83.8 -|Rb Rubid 85.5 0.8|Sr Stront 87.6 1.0|Y Itr 88.9 1.2|Zr Cyrkon 91.2 1.3|Nb Niob 92.9 1.6|Mo Molibden 96.0 2.2|Tc Technet 97 1.9|Ru Ruten 101.1 2.2|Rh Rod 102.9 2.3|Pd Pallad 106.4 2.2|Ag Srebro 107.9 1.9|Cd Kadm 112.4 1.7|In Ind 114.8 1.8|Sn Cyna 118.7 2.0|Sb Antymon 121.8 2.1|Te Tellur 127.6 2.1|I Jod 126.9 2.7|Xe Ksenon 131.3 -|Cs Cez 132.9 0.8|Ba Bar 137.3 0.9|La Lantan 138.9 1.1|Ce Cer 140.1 1.1|Pr Prazeodym 140.9 1.1|Nd Neodym 144.2 1.1|Pm Promet 145 1.1|Sm Samar 150.4 1.2|Eu Europ 152.0 1.2|Gd Gadolin 157.3 1.2|Tb Terb 158.9 1.2|Dy Dysproz 162.5 1.2|Ho Holm 164.9 1.2|Er Erb 167.3 1.2|Tm Tul 168.9 1.3|Yb Iterb 173.0 1.1|Lu Lutet 175.0 1.3|Hf Hafn 178.5 1.3|Ta Tantal 180.9 1.5|W Wolfram 183.8 2.4|Re Ren 186.2 1.9|Os Osm 190.2 2.2|Ir Iryd 192.2 2.2|Pt Platyna 195.1 2.3|Au Złoto 197.0 2.4|Hg Rtęć 200.6 1.9|Tl Tal 204.4 1.8|Pb Ołów 207.2 1.8|Bi Bizmut 209.0 1.9|Po Polon 209 2.0|At Astat 210 2.2|Rn Radon 222 -|Fr Frans 223 0.7|Ra Rad 226 0.9|Ac Aktyn 227 1.1|Th Tor 232.0 1.3|Pa Protaktyn 231.0 1.5|U Uran 238.0 1.4|Np Neptun 237 1.4|Pu Pluton 244 1.3|Am Ameryk 243 1.3|Cm Kiur 247 1.3|Bk Berkel 247 1.3|Cf Kaliforn 251 1.3|Es Einstein 252 1.3|Fm Ferm 257 1.3|Md Mendelew 258 1.3|No Nobel 259 1.3|Lr Lorens 262 -|Rf Rutherford 267 -|Db Dubn 268 -|Sg Seaborg 271 -|Bh Bohr 272 -|Hs Has 270 -|Mt Meitner 276 -|Ds Darmsztadt 281 -|Rg Roentgen 280 -|Cn Kopernik 285 -|Nh Nihon 284 -|Fl Flerow 289 -|Mc Moskow 288 -|Lv Liwermor 293 -|Ts Tenes 294 -|Og Oganeson 294 -`;
export const UKLAD = D.split('|').map((r, i) => {
  const [s, n, m, e] = r.split(' ');
  return { z: i + 1, s, n, m, e: e === '-' ? null : +e };
});
export const WG_SYMBOLU = Object.fromEntries(UKLAD.map(p => [p.s, p]));
export const MASY = Object.fromEntries(UKLAD.map(p => [p.s, +p.m]));
// masy zaokrąglone do całości (chlor 35,5), tak liczy się zwykle na lekcjach
export const MASY0 = Object.fromEntries(UKLAD.map(p => [p.s, p.s === 'Cl' ? 35.5 : Math.round(+p.m)]));
MASY0.Cu = 64;

export function pozycja(z) { // [okres, grupa]
  if (z === 1) return [1, 1];
  if (z === 2) return [1, 18];
  if (z >= 57 && z <= 71) return [8, z - 57 + 3];
  if (z >= 89 && z <= 103) return [9, z - 89 + 3];
  const starty = [[3, 2], [11, 3], [19, 4], [37, 5], [55, 6], [87, 7]];
  const [z0, okres] = starty.filter(([a]) => a <= z).pop();
  const k = z - z0; // przesunięcie od początku okresu
  if (okres <= 3) return [okres, k < 2 ? k + 1 : k + 11];
  if (okres <= 5) return [okres, k + 1];
  return [okres, k < 2 ? k + 1 : k - 13];
}

// Tablica rozpuszczalności jak w arkuszu rejonowym MKO 2024/2025.
export const ANIONY = ['OH^-', 'F^-', 'Cl^-', 'Br^-', 'I^-', 'NO3^-', 'S^2-', 'SO3^2-', 'SO4^2-', 'CO3^2-', 'SiO3^2-', 'PO4^3-'];
export const ROZP = {
  'Na^+': 'RRRRRRRRRRRR', 'K^+': 'RRRRRRRRRRRR', 'NH4^+': 'RRRRRRRRRR-R', 'Cu^2+': 'NRRR-RNNR-NN',
  'Ag^+': '-RNNNRNNTNNN', 'Mg^2+': 'NNRRRRRRRNNN', 'Ca^2+': 'TNRRRRTNTNNN', 'Ba^2+': 'RNRRRRRNNNNN',
  'Zn^2+': 'NNRRRRNTRNNN', 'Al^3+': 'NRRRRR--R-NN', 'Pb^2+': 'NNTTNRNNNNNN', 'Mn^2+': 'NRRRRRNNRNNN',
  'Fe^2+': 'NRRRRRNNRNNN', 'Fe^3+': 'NRRR-RN-R-NN',
};
export const SZEREG = ['K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H2', 'Cu', 'Ag', 'Pt', 'Au'];
