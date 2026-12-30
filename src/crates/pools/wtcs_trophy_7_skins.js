// The 40 camouflages of the WTCS Trophy VII, with their pictures from the announcement:
// https://warthunder.com/en/news/10356-market-40-new-camouflages-now-available-in-the-wtcs-trophy-vii-en
const NEWS_PICTURES =
  'https://staticfiles.warthunder.com/upload/image/0_2026/12_December/E_Sport_Trophy'

const news = (file) => `${NEWS_PICTURES}/${file}`

const thumb = (file) => `/skins/wtcs_trophy_7/${file}.webp`

export const aircraftSkins = [
  { type: 'skin', vehicle: 'nf_5a_netherlands', name: 'Oranje', thumb: thumb('nf5a'), picture: news('NF5A_43c94bd392b85f13c33ca67ed1d8d56b.jpg') },
  { type: 'skin', vehicle: 'f_14d_vf_11', name: 'Piranha', thumb: thumb('f14d'), picture: news('F14D_8fb20eadf5df855ad18d52ed03f1a0de.jpg') },
  { type: 'skin', vehicle: 'f_15ex', name: 'Iron Eagle', thumb: thumb('f15ex'), picture: news('F15EX_038038c054ea90225bf706f4864fe00b.jpg') },
  { type: 'skin', vehicle: 'fa_18d_late', name: 'Chargers', thumb: thumb('fa18d'), picture: news('FA18D_e050bfc2fffb9741ab722b354cd6e3df.jpg') },
  { type: 'skin', vehicle: 'fa_18c_early', name: 'Dragon’s Veil', thumb: thumb('fa18cusa'), picture: news('FA18CUSA_c13add3a541fa351316c2c0d1ac134c9.jpg') },
  { type: 'skin', vehicle: 'j_16', name: 'A Theme For Venla', thumb: thumb('j16'), picture: news('J16_a8c6cb930d2d0fbb541e38758d294d31.jpg') },
  { type: 'skin', vehicle: 'su_30mkk', name: 'A Theme For Ron', thumb: thumb('su30mkk'), picture: news('Su30MKK_95a6820d4188f877e046be65591331be.jpg') },
  { type: 'skin', vehicle: 'alpha_jet_a_thailand', name: 'Daredevil', thumb: thumb('alphajet'), picture: news('AlphaJet_a83e62b83517fe3f1b9948eb98dce6ab.jpg') },
  { type: 'skin', vehicle: 'su_30mk2v_venezuela', name: 'Centinela', thumb: thumb('su30mkm'), picture: news('Su30MKM_65595d55f84121d2ef673d848d9806da.jpg') },
  { type: 'skin', vehicle: 'f_2a_adtw', name: 'Tadakatsu', thumb: thumb('f2'), picture: news('F2_a4bbe8b4251aed5e175b6a007240b8e3.jpg') },
  // The announcement has no picture of this one, so it shows the vehicle's.
  { type: 'skin', vehicle: 'mig_25pd', name: 'Cosmos' },
  { type: 'skin', vehicle: 'su-7bkl', name: 'Arctic Raven', thumb: thumb('su7bkl'), picture: news('Su7BKL_e6bb30dc54dfb09408101b12c94c848a.jpg') },
  { type: 'skin', vehicle: 'ariete', name: 'Veltri', thumb: thumb('ariete'), picture: news('Ariete_30bf49bfaace99910d7e90378a639bf8.jpg') },
  { type: 'skin', vehicle: 'tornado_ids_it', name: 'Diavolo', thumb: thumb('tornado'), picture: news('Tornado_6d0ed40a4d0c568fd06300799705f6bf.jpg') },
  { type: 'skin', vehicle: 'harrier_frs1', name: 'Crimson Sea', thumb: thumb('seaharrier'), picture: news('SeaHarrier_4eb704ee54bea01e2ac68ab4f1cab75b.jpg') },
  { type: 'skin', vehicle: 'ef_2000_aesa', name: 'Phantom Memories', thumb: thumb('eurofighter'), picture: news('Eurofighter_a610145e61da3665088a93e6407e46fb.jpg') },
  { type: 'skin', vehicle: 'fa_18c_switzerland', name: 'Alpine', thumb: thumb('fa18cswiss'), picture: news('FA18CSwiss_b9c974d475e3e172dd95016f57ac7a2a.jpg') },
  { type: 'skin', vehicle: 'saab_jas39_pre_serie', name: 'Nidhogg', thumb: thumb('jas39'), picture: news('Jas39_45163abbf0d3c0070f3fcfc111133809.jpg') },
]

export const groundSkins = [
  { type: 'skin', vehicle: 'fr_arl_44', name: 'Coq au vin', thumb: thumb('arl44'), picture: news('ARL44_3e913328a50736f07829b17a54f14bcd.jpg') },
  { type: 'skin', vehicle: 'fr_amx_30_super', name: 'Lisieux', thumb: thumb('amx30'), picture: news('AMX30_4b945179024519699ca8d1445ece58d2.jpg') },
  { type: 'skin', vehicle: 'us_m1a1_hc_usmc', name: 'Leukocyte', thumb: thumb('abramscb'), picture: news('AbramsCB_1ab7075c8c4f307067fea277fc08cba7.jpg') },
  { type: 'skin', vehicle: 'us_t25', name: 'Tomcat', thumb: thumb('t25'), picture: news('T25_5b878b701610f0f04b73c320c806a29b.jpg') },
  { type: 'skin', vehicle: 'us_m1_ip_abrams', name: 'Foxhole', thumb: thumb('m1ip'), picture: news('M1IP_f8714a81ed728eb244884bb74c7a592e.jpg') },
  { type: 'skin', vehicle: 'us_t92', name: 'Rage Bait', thumb: thumb('t92'), picture: news('T92_bfea93dae61c98798e78742aee715b88.jpg') },
  { type: 'skin', vehicle: 'ussr_t_44', name: 'Textbook', thumb: thumb('t44'), picture: news('T44_32728f4a90126a6f5f68568fa8d531be.jpg') },
  { type: 'skin', vehicle: 'ussr_t_80ue1', name: 'Delta-6', thumb: thumb('t80ue'), picture: news('T80UE_b3f08022c454245b261b6dd8d195d627.jpg') },
  { type: 'skin', vehicle: 'ussr_bmd_4', name: 'Alpha-14', thumb: thumb('bmd4m'), picture: news('BMD4M_9daad1efe15461e6cdd59925ff0b54fb.jpg') },
  { type: 'skin', vehicle: 'ussr_object_416', name: 'Chita', thumb: thumb('obj416'), picture: news('Obj416_b6bd6517617d2361b06d452a1fd98292.jpg') },
  { type: 'skin', vehicle: 'uk_fv721_fox', name: 'Fennec Fox', thumb: thumb('fox'), picture: news('Fox_5f6bb2fe21d1cb665bf2bbac2fa86fd3.jpg') },
  { type: 'skin', vehicle: 'uk_challenger_1_mk_3_gulf', name: 'Mary', thumb: thumb('challengerds'), picture: news('ChallengerDS_903530d23688dca115a1fc875e2cac80.jpg') },
  { type: 'skin', vehicle: 'jp_m41_walker_bulldog', name: 'Champion', thumb: thumb('m41jp'), picture: news('M41JP_3f076db85f41231fc2aaacf7e07bd2ef.jpg') },
  { type: 'skin', vehicle: 'jp_tkx_prot', name: 'The Old Ways', thumb: thumb('tkx'), picture: news('TKX_897dc60cb709f64d0dd69fa58678ef47.jpg') },
  { type: 'skin', vehicle: 'jp_type_5_ho_ri_production', name: 'Ito', thumb: thumb('horiproduction'), picture: news('HoRiProduction_455ab25d26502b6464a29aedfb68ed02.jpg') },
  { type: 'skin', vehicle: 'jp_type_90b_camo', name: 'Sakura', thumb: thumb('type90fuji'), picture: news('Type90Fuji_9498a5928f6a002da62ce4e19a84a4c0.jpg') },
  { type: 'skin', vehicle: 'it_c1_ariete_pso', name: 'Enigma', thumb: thumb('arietepso'), picture: news('ArietePSO_44e5d0101b1ce7d5f9250cfe705e41fb.jpg') },
  { type: 'skin', vehicle: 'it_c1_ariete', name: 'Spatha', thumb: thumb('arietec1'), picture: news('ArieteC1_614bf5bbf4a36bdb3f858154129ce886.jpg') },
  { type: 'skin', vehicle: 'germ_leopard_2a8', name: 'Urban Warrior', thumb: thumb('leopard2a8'), picture: news('Leopard2A8_98fe229ac87d15a29418b3e68d5d9f01.jpg') },
  { type: 'skin', vehicle: 'germ_pzkpfw_vi_ausf_b_tiger_iih', name: 'Weltschmerz', thumb: thumb('tigeriih'), picture: news('TigerIIH_4cda91c6f8fd50ed7d33a11c8cd3f1c9.jpg') },
  { type: 'skin', vehicle: 'cn_wz_305', name: 'Viperidae', thumb: thumb('wz305'), picture: news('WZ305_afee358238621e0ff88130e94014307b.jpg') },
  { type: 'skin', vehicle: 'cn_pgz_09', name: 'DP-E2', thumb: thumb('pgz09'), picture: news('PGZ09_a3a43bc3907df9a6792b5ba66d4ec16d.jpg') },
]
