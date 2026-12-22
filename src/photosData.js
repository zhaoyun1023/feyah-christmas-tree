export const PUBLIC_URL = process.env.PUBLIC_URL || ''

export function asset(path) {
  if (!path) return PUBLIC_URL
  return `${PUBLIC_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export const GREETING = {
  recipient: 'Feyah',
  headline: 'Feyah Merry Christmas',
  subtitle: 'May every winter night sparkle with warmth, laughter, and all your favorite moments.',
  chineseSubtitle: '愿这个冬天的每一场雪与星光，都为你温柔闪耀',
  footerTag: '❄ Special Christmas Edition · For Feyah ❄'
}

export const PHOTOS = [
  { id: 1, src: asset('/photos/01.jpg'), thumb: asset('/photos/thumbs/01.jpg'), width: 575, height: 1024, title: 'Warm Afternoon Glow', caption: '温柔的午后光影，刚好定格最明媚的笑意' },
  { id: 2, src: asset('/photos/02.jpg'), thumb: asset('/photos/thumbs/02.jpg'), width: 682, height: 1024, title: 'Crimson Elegance', caption: '深红丝绒般的节日气息，惊艳又耀眼' },
  { id: 3, src: asset('/photos/03.jpg'), thumb: asset('/photos/thumbs/03.jpg'), width: 767, height: 1024, title: 'Starry Town Night', caption: '山城万家灯火，像落进冬夜的满天星河' },
  { id: 4, src: asset('/photos/04.jpg'), thumb: asset('/photos/thumbs/04.jpg'), width: 767, height: 1024, title: 'Midnight Breeze', caption: '晚风轻拂的旅途夜晚，自由又闪亮' },
  { id: 5, src: asset('/photos/05.jpg'), thumb: asset('/photos/thumbs/05.jpg'), width: 576, height: 1024, title: 'Vibrant Journey', caption: '鲜活的红与黑，每一刻都充满灵动色彩' },
  { id: 6, src: asset('/photos/06.jpg'), thumb: asset('/photos/thumbs/06.jpg'), width: 823, height: 1024, title: 'Film Camera Moment', caption: '透过复古镜头，收藏每一帧明朗时光' },
  { id: 7, src: asset('/photos/07.jpg'), thumb: asset('/photos/thumbs/07.jpg'), width: 819, height: 1024, title: 'Monochrome Grace', caption: '黑白胶片里的静谧气质，高级又耐看' },
  { id: 8, src: asset('/photos/08.jpg'), thumb: asset('/photos/thumbs/08.jpg'), width: 767, height: 1024, title: 'Golden Horizon', caption: '暮色云海与远山，把浪漫留给日落时分' },
  { id: 9, src: asset('/photos/09.jpg'), thumb: asset('/photos/thumbs/09.jpg'), width: 682, height: 1024, title: 'Lantern & Serenity', caption: '暖黄灯笼与林间微风，岁月温柔且安静' },
  { id: 10, src: asset('/photos/10.jpg'), thumb: asset('/photos/thumbs/10.jpg'), width: 703, height: 1024, title: 'Red Wall & Lily', caption: '红墙白百合，自带电影感的圣诞红' },
  { id: 11, src: asset('/photos/11.jpg'), thumb: asset('/photos/thumbs/11.jpg'), width: 767, height: 1024, title: 'Lantern Over Lights', caption: '一盏暖灯伴着远处星火，温暖整个冬夜' },
  { id: 12, src: asset('/photos/12.jpg'), thumb: asset('/photos/thumbs/12.jpg'), width: 1024, height: 767, title: 'Sunlit Fields & Pup', caption: '金色稻田、绣球花与小柴犬的治愈午后' },
  { id: 13, src: asset('/photos/13.jpg'), thumb: asset('/photos/thumbs/13.jpg'), width: 682, height: 1024, title: 'Courtyard Story', caption: '木屋庭院里的优雅一瞬，如画卷般动人' },
  { id: 14, src: asset('/photos/14.jpg'), thumb: asset('/photos/thumbs/14.jpg'), width: 767, height: 1024, title: 'Mountain Sunlight', caption: '阳光洒满古镇山谷，微风恰好经过' },
  { id: 15, src: asset('/photos/15.jpg'), thumb: asset('/photos/thumbs/15.jpg'), width: 245, height: 1024, title: 'Stream & Swing Triptych', caption: '木桥、秋千与溪水，三格电影里的清风时光' }
]
