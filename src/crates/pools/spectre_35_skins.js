// The 40 skins of the Spectre 35 trophy, from its page on the Market. The announcement
// doesn't name them: https://warthunder.com/en/news/10404-market-40-new-user-created-camouflages-in-the-spectre-35-trophy-en
const news = (file) =>
  `https://staticfiles.warthunder.com/upload/image/0_2026/12_December/Trophy/${file}`
const live = (file) => `https://cdn-live.warthunder.com/uploads/${file}`
const thumb = (file) => `/skins/spectre_35/${file}.webp`

// The authors' posts on WT Live gave most of these names, so the coupon in the game may
// word them a bit differently. Näcken is the exact name.
const namedSkins = [
  { type: 'skin', vehicle: 'su_35s', name: '901', thumb: thumb('su_35s'), picture: live('26/59/ab/68133295cc55dbeb916b15fd970e638d2e_lq/%D0%BE%D0%B1%D0%BB%D0%BE%D0%B6%D0%BA%D0%B0.jpg') },
  { type: 'skin', vehicle: 'ussr_t_80bv_rm', name: 'Winter Splinter', thumb: thumb('t_80bv_rm'), picture: live('57/70/a2/25498ce4481e419c8aa1bfa4345d635fe0_lq/preview.jpg') },
  { type: 'skin', vehicle: 'f_35a_germany', name: 'Norm 83', thumb: thumb('f_35a_germany'), picture: live('07/2f/a1/1a8ec2703c0b7a1997325eee36831b1704_lq/Cover2.jpg') },
  { type: 'skin', vehicle: 'f_35a_raaf', name: 'Legacy ARDU', thumb: thumb('f_35a_raaf'), picture: live('20/34/8b/fcb795acac00b7f9d1f0d0cc2ac4170612_lq/Cover4.jpg') },
  { type: 'skin', vehicle: 'us_m1a2_sep2_abrams', name: 'Who Dat?', thumb: thumb('m1a2_sep2'), picture: live('d9/4b/b6/8caaaf9117e91ea21c101749a75a7726da_lq/Cover.png') },
  { type: 'skin', vehicle: 'ussr_t_90m_arena_m', name: 'B-07 Urban', thumb: thumb('t_90m_arena_m'), picture: live('79/be/d5/ade9d1e29c433c011224b70825145795f8_lq/Cover.png') },
  { type: 'skin', vehicle: 'it_c1_ariete_hitfact_mk2', name: 'Fieramosa', thumb: thumb('c1_ariete_hitfact_mk2'), picture: live('12/fb/76/9f21bc27f2caa2ae4cab1e0e92cee4b154_lq/Cover.png') },
  { type: 'skin', vehicle: 'mirage_2000_9ead_uae', name: '715', thumb: thumb('mirage_2000_9ead'), picture: live('ed/a9/a7/c7d63cbe1d1425187eae3e682b10a9bf66_lq/%D0%BE%D0%B1%D0%BB%D0%BE%D0%B6%D0%BA%D0%B02.jpg') },
  { type: 'skin', vehicle: 'ussr_btr_90_2004', name: 'Splinter', thumb: thumb('btr_90'), picture: live('40/6d/ea/0e35b480066309af8bf5250ac94fd716e9_lq/btr90_promo.png') },
  { type: 'skin', vehicle: 'bf-109g-2', name: 'Grünherz', thumb: thumb('bf_109g_2'), picture: live('f1/a9/e5/c4a6c8a5310579457e9d859c3198915e4d_lq/foto+film.jpg') },
  { type: 'skin', vehicle: 'cn_t_34_85_tpo_50', name: 'Firefighter', thumb: thumb('t_34_85_tpo_50'), picture: live('52/69/72/0279ea570be3879bcbb814ad084a0f1224_lq/0-1.jpg') },
  { type: 'skin', vehicle: 'b_25j_30_vvs_ussr', name: '43-28017', thumb: thumb('b_25j_30'), picture: live('99/da/77/9cb282b98756dff4bb3b5b2cffe088e644_lq/%D0%9E%D0%91%D0%9B%D0%9E%D0%96%D0%9A%D0%90+%E2%80%94+%D0%9D%D0%9E%D0%A0%D0%9C+%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F.png') },
  { type: 'skin', vehicle: 'sw_patria_bmp_3', name: 'Näcken', thumb: thumb('amv_bmp_3') },
  { type: 'skin', vehicle: 'germ_pzkpfw_vi_ausf_b_tiger_iip', name: 'Haustenbeck Trials', thumb: thumb('tiger_2_p'), picture: news('940_germ_pzkpfw_VI_ausf_b_tiger_IIp_58b4df6c240b801ebedfc0f7e32f56d8.jpg') },
]

// Add a "name" to these.
const unnamedSkins = [
  { type: 'skin', vehicle: 'j_35', thumb: thumb('j_35'), picture: news('940_j_35_bb0a09d055d7f59117bd57b8136e813a.jpg') },
  { type: 'skin', vehicle: 'uk_m1a2_sep3_abrams', thumb: thumb('m1a2_sep3'), picture: news('940_uk_m1a2_sep3_abrams_424b32e3b6725d4bb8e18437b37dcff6.jpg') },
  { type: 'skin', vehicle: 'f_35a_finland', thumb: thumb('f_35a_finland'), picture: news('940_f_35a_finland_b17d3ea42b71fac7b472c13e3ab4725a.jpg') },
  { type: 'skin', vehicle: 'z_10me', thumb: thumb('z_10me'), picture: news('940_z_10me_8434e81b84b9abc456fbf6fd80bf3d84.jpg') },
  { type: 'skin', vehicle: 'f_35i_adir', thumb: thumb('f_35i'), picture: news('940_f_35i_adir_a639e0d5fa54f778df42b148388c925e.jpg') },
  { type: 'skin', vehicle: 'f_35a_italy', thumb: thumb('f_35a_italy'), picture: news('940_f_35a_italy_2f96cf9f4d6104e1e1ae2c60cf59a13b.jpg') },
  { type: 'skin', vehicle: 'fr_vbci_philoctetes', thumb: thumb('vbci_t40') },
  { type: 'skin', vehicle: 'us_stingray_2', thumb: thumb('stingray_2') },
  { type: 'skin', vehicle: 'jp_type_93', thumb: thumb('type_93') },
]

// Add a "vehicle" (its id on the wiki) and a "name" to these, then run
// "npm run add-vehicles". The files are named after the place of the skin in the list on
// the Market, with 12 items in each row.
const unknownSkins = [
  { type: 'skin', thumb: thumb('row_1_item_5') },
  { type: 'skin', thumb: thumb('row_1_item_7') },
  { type: 'skin', thumb: thumb('row_1_item_9') },
  { type: 'skin', thumb: thumb('row_1_item_12') },
  { type: 'skin', thumb: thumb('row_2_item_2') },
  { type: 'skin', thumb: thumb('row_2_item_3') },
  { type: 'skin', thumb: thumb('row_2_item_9') },
  { type: 'skin', thumb: thumb('row_2_item_10') },
  { type: 'skin', thumb: thumb('row_3_item_2') },
  { type: 'skin', thumb: thumb('row_3_item_3') },
  { type: 'skin', thumb: thumb('row_3_item_6') },
  { type: 'skin', thumb: thumb('row_3_item_11') },
  { type: 'skin', thumb: thumb('row_3_item_12') },
  { type: 'skin', thumb: thumb('row_4_item_2') },
  { type: 'skin', thumb: thumb('row_4_item_3') },
  { type: 'skin', thumb: thumb('row_4_item_4') },
  { type: 'skin', thumb: thumb('row_5_item_12') },
]

export const spectre35Skins = [...namedSkins, ...unnamedSkins, ...unknownSkins]
