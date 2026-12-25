export const artists = [
  {
    name: "168",
    slug: "168",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798048071/0268f75b4c0770dc8c98a701d5563bab_rlzxxw.jpg"
  },
  {
    name: "290",
    slug: "290",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798048029/ab6761610000e5eb8cc7fcf2008092b70f7afd53_rpwtuh.jpg"
  },
  {
    name: "CILI",
    slug: "cili",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798047580/ab6761610000e5ebb1afecc34bb605a017729701_jwecgg.jpg"
  },
  {
    name: "BEKATRINA",
    slug: "bekatrina",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798047811/images_oiuiaa.jpg"
  },
  {
    name: "BAATARFLY",
    slug: "baatarfly",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798047489/High-Contrast_Portrait_in_Black_and_White_ntzuyk.png"
  },
  {
    name: "XOMBOO",
    slug: "xomboo",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798048197/channels4_profile_xy0cu5.jpg"
  },
  {
    name: "NMA",
    slug: "nma",
    role: "Artist",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798048258/Monochrome_Rapper_in_Tactical_Streetwear_dm8ywm.png"
  },
  {
    name: "MERGEN",
    slug: "mergen",
    role: "Producer",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798047928/avatars-yl2cp8LGtIRO9LDF-M2lznQ-t1080x1080_dxn3yf.jpg"
  },
  {
    name: "COZYSLASHCLOT",
    slug: "cozyslashclot",
    role: "Producer",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798047489/Gritty_Noir_Portrait_with_Tattooed_Hand_corwwz.png"
  },
  {
    name: "HXSOYVM",
    slug: "hxsoyvm",
    role: "Producer",
    image: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798048468/Hooded_Streetwear_Portrait_in_Blue_Accents_qpyqbs.png"
  }
] as const;

export type Artist = (typeof artists)[number];

export function portraitSources(artist: Artist, widths: number[]) {
  return widths.map(width => {
    const url = artist.image.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`);
    return `${url} ${width}w`;
  }).join(", ");
}
