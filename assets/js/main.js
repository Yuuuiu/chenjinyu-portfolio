/* =====================================================================
   陈锦育 · 个人作品集 —— 前端脚本
   数据源：本文件内维护（纯原生 JS，无任何外部依赖）
   支持：Tab 无障碍与 URL Hash 深链接、弹窗项目信息表、上下部切换与失败重试、SVG 兜底
   ===================================================================== */
(function () {
  'use strict';

  /* ==================== 资源源 ==================== */
  /* 国内加速：视频与图片全部托管在阿里云 OSS（上海），GitHub Pages 只承载 HTML/CSS/JS */
  var LOCAL_PREVIEW = window.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+)$/.test(window.location.hostname);
  var VIDEO_BASE = 'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/videos/';
  var IMG_BASE = 'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/';

  /* 图片路径统一转换：本地相对路径 → OSS 直链 */
  var FILE_BASE = LOCAL_PREVIEW ? '' : IMG_BASE;
  function fileUrl(p) {
    if (!p) { return p; }
    if (/^https?:/i.test(p)) { return p; }
    return FILE_BASE + encodeURI(p);
  }

  function migratedAssetUrl(p) { return LOCAL_PREVIEW ? p : IMG_BASE + 'portfolio-v2-public-0054928/' + p; }

  function imgUrlBase(p) {
    if (p && p.indexOf('images/film-notes/') === 0) { return LOCAL_PREVIEW ? p : IMG_BASE + 'film-20261214-f7429ab0/' + p; }
    if (p === 'images/gallery/portfolio-sanyuesan-v4-mobile.jpg' || p === 'images/gallery/portfolio-merch-v4-mobile.jpg') return migratedAssetUrl(p);
    if (!p) { return p; }
    if (p.indexOf('images/gallery/course-selected/') === 0) { return migratedAssetUrl(p); }
    if (p.indexOf('assets/') === 0) {
      return LOCAL_PREVIEW ? p : (IMG_BASE + 'images/' + p.split('/').pop());
    }
    if (p.indexOf('http') === 0) { return p; }
    if (LOCAL_PREVIEW) { return p; }
    return IMG_BASE + p.replace(/^\.?\//, '');
  }

  function imgUrl(p, width) {
    var url = imgUrlBase(p);
    if (!url || LOCAL_PREVIEW) { return url; }
    if (url.indexOf('x-oss-process=') >= 0) { return url; }
    var clean = url.split('?')[0];
    if (!/\.(jpe?g|png|webp)$/i.test(clean)) { return url; }
    if (width === 0) { return url; }
    var w = width || 1200;
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'x-oss-process=image/resize,w_' + w + '/format,webp/quality,q_80';
  }

  /* 文档链接 → 站内 PDF 预览页（OSS 默认域名强制下载，PDF.js 用 fetch 读） */
  function viewerHref(href) {
    if (!href) { return href; }
    var p = href, page = '', m = p.match(/#page=(\d+)/);
    if (m) { page = '&page=' + m[1]; p = p.split('#')[0]; }
    if (p.indexOf(IMG_BASE) === 0) { p = p.slice(IMG_BASE.length); }
    if (/^https?:/i.test(p)) { return href; }
    return 'doc-viewer.html?file=' + encodeURIComponent(p) + page + (currentWorkId ? ('&work=' + encodeURIComponent(currentWorkId)) : '');
  }

  /* 内联 SVG 占位图（图片加载失败时兜底，避免破图） */
  function fallbackSvg(label) {
    var safe = String(label || '作品画面').replace(/[<>&"']/g, '').slice(0, 22);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
      '<rect width="640" height="360" fill="#EFEEEA"/>' +
      '<rect x="20" y="20" width="600" height="320" fill="none" stroke="#DCDAD3" stroke-width="1"/>' +
      '<text x="320" y="176" text-anchor="middle" fill="#6E6E6E" font-size="18" font-family="Microsoft YaHei,PingFang SC,sans-serif">' + safe + '</text>' +
      '<text x="320" y="206" text-anchor="middle" fill="#9A9A9A" font-size="12" font-family="sans-serif">IMAGE LOADING UNAVAILABLE</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  /* ==================== 数据：方向（七个内容方向，聚焦 AI 主线） ==================== */
  var DIRECTIONS = [
    {
      id: 'ai',
      num: '壹',
      name: 'AI 影像 · 六部短片',
      en: 'AI VIDEO & AIGC',
      tagline: '漫剧预告 · 热梗喜剧 · 亲情故事 · 神话改编',
      desc: '从故事和人物出发，看片中怎样用镜头交代选择。'
    },
    {
      id: 'interactive',
      num: '贰',
      name: '交互装置 · 新媒体艺术',
      en: 'INTERACTIVE ART',
      tagline: 'TouchDesigner · 手势识别 · 粒子系统 · 获奖背书',
      desc: '围绕非遗数字化与情绪可视化的实时交互探索，涵盖多部国家级获奖作品'
    },
    {
      id: 'film',
      num: '叁',
      name: '影视创作 · 动态影像',
      en: 'FILM & MOTION',
      tagline: '视听语言 · 拍摄剪辑 · 调色 · After Effects',
      desc: '从剧本策划、实地拍摄到剪辑调色的完整短片创作，支撑 AI 影像叙事与剪辑'
    },
    {
      id: 'gallery',
      num: '肆',
      name: '平面 IP 与视觉设计',
      en: 'IP & VISUAL DESIGN',
      tagline: '角色 IP · AI 海报 · 竞赛展板 · 文创衍生',
      desc: '合并呈现文旅/文物拟人 IP、AI 影像主视觉海报、竞赛展板与「青铜遗韵」文创衍生品'
    },
    {
      id: 'process',
      num: '伍',
      name: '创作过程 · 工作流',
      en: 'PROCESS & WORKFLOW',
      tagline: '三视图锚定 · 提示词记录 · 概念分镜 · TD 节点',
      desc: '展开 AI 角色三视图、提示词迭代、分镜原画与 TouchDesigner 实现的完整工作流',
      countLabel: '过程图 32 张'
    },
    {
      id: 'writing',
      num: '陆',
      name: '文字与策划',
      en: 'WRITING & PLANNING',
      tagline: '世界观设定 · 剧本 · 分镜 · 运营方案',
      desc: '世界观、剧本分镜与商业策划类文档，覆盖新媒体与 AI 漫剧前期全流程',
      countLabel: '文档 9 份'
    },
    {
      id: 'code',
      num: '柒',
      name: '技术代码 · 提效脚本',
      en: 'CODE & TOOLS',
      tagline: 'ffmpeg 自动化 · PowerShell · Processing · TD',
      desc: '成片自动化构建脚本与音画互动源码，展示工程化提效与实时实现能力',
      countLabel: '源码 4 项'
    }
  ];

  var WORKS = [
    /* ---- 壹 · AI 影像，顺序同时用于作品网格和播放器 ---- */
    {
      id: 'ai_xiuzhang', dir: 'ai', title: '《绣藏》', duration: '2:56',
      year: '2026', tags: ['AI 漫剧预告片', '非遗奇幻'], poster: 'images/posters/ai_xiuzhang.jpg',
      role: '剧本、分镜、美术资产制作、视频生成与剪辑', team: '团队主创', tools: ['即梦', 'Midjourney', 'After Effects'],
      desc: '失忆少年墨尘靠日记寻找孪生哥哥。养大他的染婆为他挡住追兵，却忘了那首哄他入睡的歌。',
      highlight: '小时候她托住他，长大后他握住她'
    },
    {
      id: 'ai_yangyangtang', dir: 'ai', title: '《盐阳叹》', duration: '1:04',
      year: '2026', tags: ['AI 神话短片', '长阳廪君传说'], poster: 'images/posters/ai_yangyangtang.jpg',
      role: '参与视觉叙事、影像生成、剪辑与调色', team: '团队主创', tools: ['即梦', '视频生成', '剪辑调色'],
      desc: '巴人首领廪君要带族人继续前行，盐水女神却想留他共度余生。为了让天光重现，他向所爱之人射出了那一箭。',
      highlight: '一箭只占一瞬，送别却有十几秒'
    },
    {
      id: 'ai_doubao', dir: 'ai', title: '《小奶与小美》', duration: '2:20',
      year: '2026', tags: ['AI 喜剧短片', '热梗改编'], poster: 'images/posters/ai_doubao.jpg',
      role: '参与影像制作与剪辑', team: '团队协作', tools: ['即梦', 'AI 数字人', '剪辑合成'],
      desc: '一张踩旗照让奶龙和袋鼠两大部落约战。决斗正酣，现场记者豆包接到一通电话，双方竟然都停了手。',
      highlight: '铃声一响，让决斗双方等记者接完电话'
    },
    {
      id: 'ai_yegou', dir: 'ai', title: '《野生狗奶》', duration: '4:07',
      year: '2026', tags: ['AI 动作喜剧短片', '群像追逐'], poster: 'images/posters/ai_yegou.jpg',
      role: '参与影像制作与剪辑', team: '团队协作', tools: ['即梦', '视频生成', '剪辑配音'],
      desc: '各路高手为一盒“野生狗奶”打到筋疲力尽。最早溜走的少年却在这时折返，他要靠这盒奶救回自己的首领。',
      highlight: '同一盒奶，前半段是笑点，后半段是人情'
    },
    {
      id: 'ai_dasheng', dir: 'ai', title: '《灾厄战线》', duration: '1:36',
      year: '2026', tags: ['AI 奇幻概念短片', '群像预告'], poster: 'images/posters/ai_dasheng.jpg',
      role: '参与影像制作与剪辑', team: '团队协作', tools: ['即梦', '视频生成', '剪辑合成'],
      desc: '人们只看见海啸和山火，清障者却能看见灾害背后以恐惧为食的巨兽。他们必须联手，挡住逼近城市的下一场灾厄。',
      highlight: '从一只眼睛拉到整颗星球，让危险越变越大'
    },
    {
      id: 'ai_cannes', dir: 'ai', title: '《倒退的棕榈叶》', duration: '3:55',
      year: '2026', tags: ['英文 AI 剧情短片', '奇幻亲情'], poster: 'images/posters/ai_cannes.jpg',
      role: '全程参与，重点做影像生成与后期制作', team: '团队协作', tools: ['即梦', 'Midjourney', '剪辑调色'],
      desc: '导演江澜答应带女儿小雨去戛纳看海。车祸后，他走进自己的电影，时间能倒退，约好的海滩却怎么也到不了。',
      highlight: '用两次承诺和一只玩具熊，讲一次迟到的陪伴'
    },
    /* ---- 贰 · 交互装置 ---- */
    {
      id: 'itd_shange', dir: 'interactive',
      duration: '0:59',
      title: '《山歌回音壁》声音与灯光互动装置',
      year: '2026', tags: ['Processing', '音画互动', '声光装置'],
      role: '独立创作（概念 / 音画程序 / 声光联动）',
      team: '独立完成',
      tools: ['Processing', '音画互动', '灯光联动'],
      poster: 'assets/images/itd_shange_v2.jpg',
      result: '', scale: '', teamSize: '',
      desc: '声音与灯光交互装置：以《文山·沉积之书》影像为呈现载体，观众的声音与动作驱动灯光与画面回应，把「山歌」转译为空间中的声光回响。',
      credit: '独立创作 · 中国好创意大赛 · 学术组国家级二等奖'
    },
    {
      id: 'itd_yixiu', dir: 'interactive',
      duration: '3:33',
      title: '《一绣成祥》',
      year: '2026', tags: ['TouchDesigner', '粒子系统', '手势识别', '壮锦'],
      role: '独立创作 · 队长（TD 粒子 / 手势交互 / 展板）',
      team: '独立完成',
      tools: ['TouchDesigner', '粒子系统', '手势识别'],
      result: '', scale: '', teamSize: '',
      desc: '壮锦·绣球非遗数字交互装置：蛙纹、花卉、祥云纹样转译为粒子，观众以自然手势操控纹样汇聚生长与解构重组。',
      credit: '独立创作 · 队长 · 米兰设计周国家级三等奖（指导教师：李紫阳、程思、刘琼）'
    },
    {
      id: 'itd_ironfire', dir: 'interactive',
      title: '《铁火生花》IRON FIRE BLOOM',
      year: '2026', tags: ['TouchDesigner', 'GPU粒子', '手势交互', '非遗数字化'],
      duration: '1:54',
      role: '独立创作（概念 / 分镜 / TD 粒子 / 脚本成片）',
      team: '独立完成',
      tools: ['TouchDesigner', 'GPU 粒子', 'PowerShell / ffmpeg'],
      result: '', scale: '', teamSize: '',
      desc: '非遗打铁花数字交互装置：1600℃ 铁水转译为 GPU 粒子，观众手势驱动铁火熔炼、迸发与绽放，让「看一次少一次」的打铁花可以被反复走近、反复体验。',
      credit: '独立创作 · 第十四届全国大学生数字媒体科技作品及创意竞赛参赛作品（编号 328499）'
    },
    {
      id: 'itd_honghua', dir: 'interactive', videoFile: 'itd_honghua-v2.mp4',
      duration: '2:18',
      title: '《红花峰林十六点·互动地图》',
      year: '2026', tags: ['TouchDesigner', '文旅', '互动地图'],
      role: '交互视觉与地图实现',
      team: '计时赛团队',
      tools: ['TouchDesigner', '互动地图'],
      result: '', scale: '', teamSize: '',
      desc: '恩施文旅融合创新计时赛作品，中国好创意大赛国家级三等奖。红花峰林景区十六景点交互游览地图。',
      credit: '中国好创意大赛 · 国家级三等奖（“跃动峡谷，潮玩清江”文旅融合与创新计时赛）'
    },
    {
      id: 'itd_xinmai', dir: 'interactive',
      duration: '2:24',
      title: '《心脉·花影》情绪交互装置',
      year: '2025', tags: ['TouchDesigner', '心率传感', 'MediaPipe', '情绪可视化'],
      role: '组长（传感器接入 / 流体粒子交互）',
      team: '第九组协作',
      tools: ['TouchDesigner', 'MediaPipe', '心率传感'],
      result: '', scale: '', teamSize: '',
      desc: '情绪可视化交互装置：心率传感与面部微表情（MediaPipe）实时驱动流体粒子，「心脉」被翻译成花与影。',
      credit: '组长（第九组）· 交互装置设计课程'
    },
    /* ---- 叁 · 影视创作 ---- */
    {
      id: 'film_wusheng', dir: 'film',
      duration: '0:59',
      title: '《无声暗涌》',
      year: '2025', tags: ['After Effects', '动态影像', '情绪'],
      role: '独立创作（概念 / 动态视觉 / 后期合成）',
      team: '独立完成',
      tools: ['After Effects', '动态图形合成'],
      result: '', scale: '', teamSize: '',
      desc: '情绪物质化实验影像：缓慢流动的粘稠液体、机械与生物组织的碰撞、闪烁噪点，把难以宣泄的压抑转成视觉系统。',
      credit: '独立创作'
    },
    {
      id: 'film_silu', dir: 'film',
      duration: '3:03',
      title: '《丝路新篇》',
      year: '2025', tags: ['AI生成', '实拍', '剪辑合成'],
      role: '独立创作（AI 生成 / 实拍素材整合 / 剪辑）',
      team: '独立完成',
      tools: ['AI 生成', '实拍', '剪辑合成'],
      result: '', scale: '', teamSize: '',
      desc: '丝绸之路主题影像：融合 AI 生成与实拍画面，从沙漠公路到森林、雪地、戈壁与城市高架，跨越古今讲述丝路传承。',
      credit: '独立创作 · 影视创作课程'
    },
    {
      id: 'film_hucheng', dir: 'film',
      duration: '1:36',
      title: '《湖城烟雨》',
      year: '2025', tags: ['实拍', '剪辑', '调色'],
      role: '拍摄 / 剪辑 / 调色',
      team: '双人合作（与焦星宇）',
      tools: ['实拍', '剪辑调色'],
      result: '', scale: '', teamSize: '',
      desc: '雨中东湖的影像实验：刻意等待雨天拍摄，栈桥、荷叶、古亭在雨雾中如水墨，探索城市与自然的关系。',
      credit: '与焦星宇合作 · 指导教师：彭隽'
    },
    {
      id: 'film_qiehuang', dir: 'film',
      duration: '3:00',
      title: '《茄香味俱全》',
      year: '2025', tags: ['短片', '剧本', '剪辑'],
      role: '独立创作（剧本 / 拍摄 / 剪辑）',
      team: '独立完成',
      tools: ['剧本', '实拍', '剪辑调色'],
      result: '', scale: '', teamSize: '',
      desc: '暖色调泡面创意短片：主角小吴从超市选购「茄皇」到宿舍煮食的线性叙事，把对家的思念藏进一碗面。',
      credit: '独立创作 · 指导教师：刘琼'
    },
    {
      id: 'film_zaoba', dir: 'film',
      duration: '1:58',
      title: '《这节早八不太好上》',
      year: '2025', tags: ['短片', '剧本', '视听语言'],
      role: '独立创作（剧本 / 手持拍摄 / 剪辑）',
      team: '独立完成',
      tools: ['剧本', '实拍', '视听剪辑'],
      result: '', scale: '', teamSize: '',
      desc: '视听语言课程短片：以暗调光影与手持镜头记录「早八」前后的宿舍深夜，把起床的挣扎拍成一场小型战役。',
      credit: '独立创作 · 视听语言课程'
    }
  ];

  /* ==================== 数据（平面 IP 与视觉设计画廊 · 合并 Tab 切换） ==================== */
  var GALLERY = [
    {
      slug: 'ip',
      group: '平面 IP 设计', en: '2D IP DESIGN', portrait: true,
      intro: '文旅角色（红仓 / 江仓）、青铜文物拟人（古器争鸣）与品牌 IP 的三视图、标准色与延展应用。',
      items: [
        { src: 'images/gallery/board_hongcang_v2.jpg', title: '《红仓》「山仓之灵」IP 设计', desc: '红花峰林文旅 IP · 三视图 / 表情 / 标准色 / 延展服饰与动作（恩施土家族文化）' },
        { src: 'images/gallery/ip_jiangcang_v2.jpg', title: '《江仓》「水仓之灵」IP 设计', desc: '清江文旅 IP · 三视图 / 表情 / 标准色 / 延展动作（与红仓为兄妹角色）' },
        { src: 'images/gallery/ip_guqi_1.jpg', title: '《古器争鸣》文物拟人 IP · 展板一', desc: '青铜器拟人角色卡牌设计 · 组队项目' },
        { src: 'images/gallery/ip_guqi_2.jpg', title: '《古器争鸣》文物拟人 IP · 展板二', desc: '青铜器拟人角色卡牌设计 · 组队项目' },
        { src: 'images/gallery/board_adcal.jpg', title: '《AD钙奶 · 成长营养搭子》品牌 IP', desc: '消费心理与品牌传播课程 · 品牌 IP 视觉' },
        { src: 'images/gallery/portfolio-sanyuesan-v4-mobile.jpg', title: '《三月三的起源与流传》游戏角色 IP', desc: '设计基础课程 · 展板重制｜文化线索、角色设定与游戏界面' },
        { src: 'images/gallery/portfolio-merch-v4-mobile.jpg', title: 'IP 文创衍生设计', desc: '体验设计课程 · 展板重制｜蟠龙纹与文创产品概念' }
      ]
    },
    {
      slug: 'aiassets',
      group: 'AI 资产 · 角色与场景', en: 'AI ASSETS · CHARACTER & SCENE', portrait: false,
      intro: 'AI 视觉开发素材：角色三视图锚定与场景概念，来自《无限流》《大圣归来》等项目的制作过程资产。',
      items: [
        { src: 'assets/images/assets/assets_wx_bus.jpg', title: '《无限流》场景 · 大巴车厢', desc: 'AI 场景概念 · 短剧视觉开发' },
        { src: 'assets/images/assets/assets_wx_puppet.jpg', title: '《无限流》角色 · 木偶人三视图', desc: 'AI 角色设定 · 三视图锚定' },
        { src: 'assets/images/assets/assets_wx_man.jpg', title: '《无限流》角色 · 中年男性三视图', desc: 'AI 角色设定 · 三视图锚定' },
        { src: 'assets/images/assets/assets_wx_woman.jpg', title: '《无限流》角色 · 女性三视图', desc: 'AI 角色设定 · 三视图锚定' },
        { src: 'assets/images/assets/assets_wx_theater.jpg', title: '《无限流》场景 · 戏台夜色', desc: 'AI 场景概念 · 氛围光效' },
        { src: 'assets/images/assets/assets_wx_passengers.jpg', title: '《无限流》场景 · 大巴乘客', desc: 'AI 场景概念 · 群像构图' },
        { src: 'assets/images/assets/assets_ds_mammoth.jpg', title: '《大圣归来》概念 · 巨兽', desc: 'AI 概念设计 · 神兽' },
        { src: 'assets/images/assets/assets_ds_dragon.jpg', title: '《大圣归来》概念 · 龙形神兽', desc: 'AI 概念设计 · 场景' },
        { src: 'assets/images/assets/assets_ds_boy.jpg', title: '《大圣归来》角色 · 少年三视图', desc: 'AI 角色设定 · 三视图' },
        { src: 'assets/images/assets/assets_ds_girl.jpg', title: '《大圣归来》角色 · 少女三视图', desc: 'AI 角色设定 · 三视图' }
      ]
    },
    {
      slug: 'shanhai',
      group: 'AI 概念 · 山海经', en: 'AI CONCEPT · MYTHICAL CREATURES', portrait: false,
      intro: 'AI 概念设计：山海经神兽与神话场景（《天问》项目与练习），均为个人 AI 生成 + 后期调色输出。',
      items: [
        { src: 'assets/images/assets2/shanhai_qilin.jpg', title: '《山海经》概念 · 麒麟', desc: 'AI 概念设计 · 神兽 · 3840×2160' },
        { src: 'assets/images/assets2/shanhai_phoenix.jpg', title: '《山海经》概念 · 白凤', desc: 'AI 概念设计 · 神鸟 · 祥云场景' },
        { src: 'assets/images/assets2/shanhai_goat.jpg', title: '《山海经》概念 · 白泽', desc: 'AI 概念设计 · 神兽 · 云海' },
        { src: 'assets/images/assets2/shanhai_tiger.jpg', title: '《山海经》概念 · 翼虎', desc: 'AI 概念设计 · 神兽 · 城阙' },
        { src: 'assets/images/assets2/shanhai_dragon.jpg', title: '《山海经》概念 · 青龙', desc: 'AI 概念设计 · 龙形神兽' },
        { src: 'assets/images/assets2/concept_tianwen.jpg', title: '《天问》概念 · 青鸾', desc: 'AI 场景概念 · 神话叙事 · 5504×3072' },
        { src: 'assets/images/assets2/concept_gate.jpg', title: '《天问》概念 · 山门', desc: 'AI 场景概念 · 巨门与瀑布' },
        { src: 'assets/images/assets2/concept_aoyu.jpg', title: '《天问》概念 · 傲羽神兽', desc: 'AI 概念设计 · 巨兽与宫阙' },
        { src: 'assets/images/assets2/concept_qilin_run.jpg', title: '《天问》概念 · 麒麟踏雪', desc: 'AI 概念设计 · 动态构图' },
        { src: 'assets/images/assets2/concept_pegasus.jpg', title: '《天问》概念 · 天马', desc: 'AI 场景概念 · 山峦仙境' },
        { src: 'assets/images/assets2/char_girl.jpg', title: 'AI 角色设计 · 少女三视图', desc: 'AI 角色设定 · 三视图与服装细节' }
      ]
    },
    {
      slug: 'projall',
      group: 'AI 项目 · 画面全览', en: 'AI PROJECTS · FRAMES', portrait: false,
      intro: 'AI 视觉开发项目过程画面（项目 1–5、黑豆、奶龙）。',
      items: [
        { src: 'assets/images/bulk/proj_01.jpg', title: '《项目4》· 画面 01', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_02.jpg', title: '《项目4》· 画面 02', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_03.jpg', title: '《项目4》· 画面 03', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_04.jpg', title: '《项目4》· 画面 04', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_05.jpg', title: '《项目4》· 画面 05', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_06.jpg', title: '《项目4》· 画面 06', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_07.jpg', title: '《项目4》· 画面 07', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_08.jpg', title: '《项目4》· 画面 08', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_09.jpg', title: '《项目4》· 画面 09', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_10.jpg', title: '《项目4》· 画面 10', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_11.jpg', title: '《项目4》· 画面 11', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_12.jpg', title: '《项目4》· 画面 12', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_13.jpg', title: '《项目5》· 画面 13', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_14.jpg', title: '《项目5》· 画面 14', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_15.jpg', title: '《项目5》· 画面 15', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_16.jpg', title: '《项目5》· 画面 16', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_17.jpg', title: '《项目5》· 画面 17', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_18.jpg', title: '《项目5》· 画面 18', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_19.jpg', title: '《项目5》· 画面 19', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_20.jpg', title: '《项目5》· 画面 20', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_21.jpg', title: '《项目5》· 画面 21', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_22.jpg', title: '《项目5》· 画面 22', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_23.jpg', title: '《项目5》· 画面 23', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_24.jpg', title: '《项目5》· 画面 24', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_25.jpg', title: '《项目3》· 画面 25', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_26.jpg', title: '《项目3》· 画面 26', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_27.jpg', title: '《项目3》· 画面 27', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_28.jpg', title: '《项目3》· 画面 28', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_29.jpg', title: '《项目3》· 画面 29', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_30.jpg', title: '《项目3》· 画面 30', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_31.jpg', title: '《项目2》· 画面 31', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_32.jpg', title: '《项目2》· 画面 32', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_33.jpg', title: '《项目2》· 画面 33', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_34.jpg', title: '《项目2》· 画面 34', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_35.jpg', title: '《项目1》· 画面 35', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_36.jpg', title: '《项目1》· 画面 36', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_37.jpg', title: '《项目1》· 画面 37', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_38.jpg', title: '《项目1》· 画面 38', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_39.jpg', title: '《黑豆》· 画面 39', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_40.jpg', title: '《黑豆》· 画面 40', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_41.jpg', title: '《黑豆》· 画面 41', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_42.jpg', title: '《黑豆》· 画面 42', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_43.jpg', title: '《黑豆》· 画面 43', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_44.jpg', title: '《黑豆》· 画面 44', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_45.jpg', title: '《奶龙第1集》· 画面 45', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_46.jpg', title: '《奶龙第1集》· 画面 46', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_47.jpg', title: '《奶龙第1集》· 画面 47', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_48.jpg', title: '《奶龙第1集》· 画面 48', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_49.jpg', title: '《奶龙第1集》· 画面 49', desc: 'AI 视觉开发 · 项目过程画面' },
        { src: 'assets/images/bulk/proj_50.jpg', title: '《奶龙第1集》· 画面 50', desc: 'AI 视觉开发 · 项目过程画面' }
      ]
    },
    {
      slug: 'charall',
      group: 'AI 角色 · 三视图合集', en: 'AI CHARACTERS · TURNAROUND', portrait: false,
      intro: 'AI 角色设计三视图与服装细节。',
      items: [
        { src: 'assets/images/bulk/char_05.jpg', title: 'AI 角色设定 · 05', desc: 'AI 角色设计 · 三视图与服装细节' },
        { src: 'assets/images/bulk/char_07.jpg', title: 'AI 角色设定 · 07', desc: 'AI 角色设计 · 三视图与服装细节' },
        { src: 'assets/images/bulk/char_08.jpg', title: 'AI 角色设定 · 08', desc: 'AI 角色设计 · 三视图与服装细节' }
      ]
    },
    {
      slug: 'ipblindbox',
      group: 'IP 衍生品 · 文旅盲盒', en: 'IP DESIGN · BLIND BOX', portrait: false,
      intro: '文旅 IP 盲盒设计：武当山、老君山主题角色的三视图、配色与隐藏款造型。',
      items: [
        { src: 'assets/images/assets3/ip_wudang_san.jpg', title: '《武当山》IP · 玄小武三视图', desc: '文旅 IP 盲盒设计 · 三视图与配色' },
        { src: 'assets/images/assets3/ip_wudang_xw.jpg', title: '《武当山》IP · 寻道记 六常规 + 隐藏款', desc: '文旅 IP 盲盒设计 · 整套角色' },
        { src: 'assets/images/assets3/ip_laojun_san.jpg', title: '《老君山》IP · 云山小君三视图', desc: '文旅 IP 盲盒设计 · 三视图与配色' },
        { src: 'assets/images/assets3/ip_wudang_hidden.jpg', title: '《武当山》IP · 金顶问天隐藏款', desc: '文旅 IP 盲盒设计 · 隐藏款造型' }
      ]
    },
    {
      slug: 'aiscene',
      group: 'AI 场景 · 概念', en: 'AI SCENE · CONCEPT', portrait: false,
      intro: 'AI 场景概念：从雾城、洞窟到夜雪城门与窗棂山河，练习空间氛围与光影叙事。',
      items: [
        { src: 'assets/images/assets3/scene_mist_city.jpg', title: 'AI 场景 · 雾城遗迹', desc: 'AI 场景概念 · 冷暖对比构图' },
        { src: 'assets/images/assets3/scene_cave_light.jpg', title: 'AI 场景 · 洞窟天光', desc: 'AI 场景概念 · 光影与体积感' },
        { src: 'assets/images/assets3/scene_night_gate.jpg', title: 'AI 场景 · 夜雪城门', desc: 'AI 场景概念 · 奇幻叙事' },
        { src: 'assets/images/assets3/scene_room.jpg', title: 'AI 场景 · 窗棂山河', desc: 'AI 场景概念 · 室内外景深' }
,
        { src: 'assets/images/assets4/scene_temple.jpg', title: '废墟神殿', desc: 'AI 场景概念：坍塌神殿、丁达尔光与石阶长廊' },
        { src: 'assets/images/assets4/scene_canyon.jpg', title: '峡谷秘境', desc: 'AI 场景概念：峡谷溪流、苔藓与顶部天光' },
        { src: 'assets/images/assets4/scene_buddha.jpg', title: '巨佛遗构', desc: 'AI 场景概念：巨型石佛与废墟建筑群，俯视构图' },
        { src: 'assets/images/assets4/board_battlefield.jpg', title: '灾厄战线 · 战场概念九宫格', desc: '战场概念镜头九宫格：红色天幕、巨兽骸骨与插剑大地' },
        { src: 'assets/images/assets4/bus_seating.jpg', title: '《未散场》EP1 · 车内座位俯视图', desc: 'AI 短剧《未散场》制作图：30 人座客车座位与角色站位俯视图' }
,
        { src: 'assets/images/assets4/scene_study.jpg', title: '古风书斋 · 窗外山河', desc: 'AI 场景：古风书斋内景与窗外「柳风山河」城景' },
        { src: 'assets/images/assets4/scene_dragonfire.jpg', title: '青龙焚城', desc: 'AI 场景：青龙喷火与废墟城市，巨物与末世构图' }
      ]
    },
    {
      slug: 'team',
      group: '团队项目 · 像素创研', en: 'TEAM PROJECTS · PIXEL LAB', portrait: true,
      intro: '与团队协作完成的 AI 视觉海报系列（参与视觉与制作），含《IRON CLAW》《WILD WING》《CHICK SQUAD》《NOVA》《GALAXY GUARDIANS》。',
      items: [
        { src: 'assets/images/team/team_iron_claw.jpg', title: '《IRON CLAW》海报', desc: '团队协作项目 · AI 视觉与海报参与制作' },
        { src: 'assets/images/team/team_wild_wing.jpg', title: '《WILD WING》海报', desc: '团队协作项目 · AI 视觉与海报参与制作' },
        { src: 'assets/images/team/team_chick_squad.jpg', title: '《CHICK SQUAD》海报', desc: '团队协作项目 · AI 视觉与海报参与制作' },
        { src: 'assets/images/team/team_nova.jpg', title: '《NOVA》海报', desc: '团队协作项目 · AI 视觉与海报参与制作' },
        { src: 'assets/images/team/team_galaxy.jpg', title: '《GALAXY GUARDIANS》海报', desc: '团队协作项目 · 横版群像视觉' }
      ]
    },
    {
      slug: 'poster',
      group: '海报设计', en: 'POSTER DESIGN', portrait: true,
      intro: '《绣藏》《倒退的棕榈叶》等 AI 影像与影视短片主海报，以及《盐阳叹》《灾厄战线》《野生狗奶》《丝路新篇》的 AI 视觉延展海报（标注非原画/实拍）。',
      items: [
        { src: 'images/gallery/poster_xiuzang_2.jpg', title: '《绣藏》主海报', desc: '西湖新风 AI 漫剧大赛 · 角色冲突主视觉' },
        { src: 'images/gallery/poster_xiuzang_1.jpg', title: '《绣藏》人物海报', desc: '西湖新风 AI 漫剧大赛 · 角色形象主视觉' },
        { src: 'images/gallery/poster_xiuzang_3.jpg', title: '《绣藏》场景海报', desc: '西湖新风 AI 漫剧大赛 · 世界观场景延展' },
        { src: 'images/gallery/poster_bear_2.jpg', title: '《倒退的棕榈叶》主海报', desc: 'AI 影像概念主视觉' },
        { src: 'images/gallery/poster_bear_3.jpg', title: '《倒退的棕榈叶》人物海报', desc: 'AI 影像概念角色延展' },
        { src: 'images/gallery/poster_bear_5.jpg', title: '《倒退的棕榈叶》场景海报', desc: 'AI 影像概念场景延展' },
        { src: 'images/gallery/poster_qingtong.jpg', title: '《青铜遗韵》海报', desc: '观察与表现课程 · 组队比赛' },
        { src: 'images/gallery/poster_hucheng_1.jpg', title: '《湖城烟雨》海报', desc: '综合创作课程 · 与焦星宇合作' },
        { src: 'images/gallery/poster_qiehuang.jpg', title: '《茄香味俱全》海报', desc: '视听语言课程结课' },
        { src: 'assets/images/gen_ai_yangyangtang_1.jpg', title: '《盐阳叹》视觉延展海报', desc: 'AI 视觉延展（练习）· 东方水墨流体主视觉，非原画/实拍' },
        { src: 'assets/images/gen_ai_dasheng_1.jpg', title: '《灾厄战线》概念横幅', desc: 'AI 视觉延展（练习）· 16:9 宽银幕概念，非原画/实拍' },
        { src: 'assets/images/gen_ai_yegou_1.jpg', title: '《野生狗奶》视觉延展海报', desc: 'AI 视觉延展（练习）· 废墟群像喜剧，非原画/实拍' },
        { src: 'assets/images/gen_film_silu_1_v2.jpg', title: '《丝路新篇》视觉延展海报', desc: 'AI 视觉延展（练习）· 跨时空三段切片，非原画/实拍' },
      ]
    },
    {
      slug: 'board',
      group: '展板设计', en: 'EXHIBITION BOARDS', portrait: true,
      intro: '《铁火生花》《一绣成祥》等竞赛汇报展板与课程综合展示版式。',
      items: [
        { src: 'images/gallery/board_ironfire.jpg', title: '《铁火生花》展板', desc: '非遗打铁花数字交互装置 · 数媒竞赛' },
        { src: 'images/gallery/board_yixiu.jpg', title: '《一绣成祥》展板', desc: '壮锦绣球非遗数字交互 · 米兰设计周' },
        { src: 'images/gallery/board_enshi.jpg', title: '恩施文旅展板', desc: '文旅融合创新计时赛' },
        { src: 'images/gallery/board_wusheng.jpg', title: '《无声暗涌》展板', desc: '情绪物质化动态影像 · Ae 结课' },
        { src: 'images/gallery/board_guhuai.jpg', title: '《孤怀楚殇》前期内容展板', desc: '屈原文化数字创作 · 综合创作5（第十组）' },
        { src: 'images/gallery/board_qiehuang.jpg', title: '《茄香味俱全》展板', desc: '视听语言课程结课' }
      ]
    },
    {
      slug: 'course-ui',
      group: 'UI 与体验设计', en: 'UI & EXPERIENCE DESIGN', portrait: true,
      intro: '三组课程设计：壮锦数字大屏的研究与体验、《织梦壮乡》的信息架构与功能界面，以及《食韵中华》的移动端高保真。',
      items: [
        { src: 'images/gallery/course-selected/brocade-research.jpg', title: '壮锦数字大屏 · 用户研究与体验路径', desc: '用户画像、旅程图与样机概念 · 课程设计' },
        { src: 'images/gallery/course-selected/weave-system.jpg', title: '《织梦壮乡》01 · 界面规范', desc: '信息架构、视觉与布局规范 · 体验设计团队项目' },
        { src: 'images/gallery/course-selected/weave-features.jpg', title: '《织梦壮乡》02 · 功能展示', desc: '文化总览、工艺与数字传承模块 · 高保真方案' },
        { src: 'images/gallery/course-selected/weave-dashboard.jpg', title: '《织梦壮乡》03 · 大屏首页', desc: '放大查看界面分区和图表布局 · 高保真原型' },
        { src: 'images/gallery/course-selected/food-home.jpg', title: '《食韵中华》 · 首页', desc: '移动端高保真 · 美食内容信息层级' },
        { src: 'images/gallery/course-selected/food-map.jpg', title: '《食韵中华》 · 美食地图', desc: '移动端高保真' },
        { src: 'images/gallery/course-selected/food-community.jpg', title: '《食韵中华》 · 美食社区', desc: '移动端高保真 · 社区内容与互动入口' }
      ]
    },
    {
      slug: 'course-3d',
      group: '三维场景', en: '3D ENVIRONMENT', portrait: false,
      intro: '《秋月共赏》是大二 Cinema 4D 课程的场景作品。先看成图，再看展板里怎么组织物件、构图和色彩。',
      items: [
        { src: 'images/gallery/course-selected/moon-render.jpg', title: '《秋月共赏》 · 场景渲染', desc: 'Cinema 4D 课程作品 · 场景成图' },
        { src: 'images/gallery/course-selected/moon-board.jpg', title: '《秋月共赏》 · 设计展板', desc: '设计说明与画面细节 · 点击查看大图' }
      ]
    },
    {
      slug: 'merch',
      group: '文创衍生品', en: 'CULTURAL & CREATIVE PRODUCTS', portrait: false,
      intro: '《青铜遗韵》系列文创的折扇、徽章、纸袋、抱枕与线下物料延展（默认展示精选 8 件，可展开全部）。',
      items: [
        { src: 'images/gallery/fan_1.jpg', title: '折扇 · 设计一', desc: '《青铜遗韵》文创 · 折扇：青铜云雷纹与兽面纹转译到扇面，国风便携衍生' },
        { src: 'images/gallery/badge_1.jpg', title: '金属徽章 · 款式一', desc: '《青铜遗韵》文创 · 金属徽章：青绿色青铜器造型珐琅徽章' },
        { src: 'images/gallery/bag_1.jpg', title: '手提纸袋 · 设计一', desc: '《青铜遗韵》文创 · 手提纸袋：主视觉款，包装延展设计' },
        { src: 'images/gallery/coaster.jpg', title: '杯垫', desc: '《青铜遗韵》文创 · 杯垫：青铜器纹样圆形排版，日常器物衍生' },
        { src: 'images/gallery/pillow.jpg', title: '抱枕', desc: '《青铜遗韵》文创 · 抱枕：青铜纹样满版印花的家居衍生' },
        { src: 'images/gallery/wall_ad_1.jpg', title: '挂墙广告 · 一', desc: '《青铜遗韵》文创 · 挂墙广告：线下展示物料，主视觉延展' },
        { src: 'images/gallery/fan_2.jpg', title: '折扇 · 设计二', desc: '《青铜遗韵》文创 · 折扇：线描青铜纹样版本，素雅黑白' },
        { src: 'images/gallery/fan_3.jpg', title: '折扇 · 设计三', desc: '《青铜遗韵》文创 · 折扇：青绿山水与青铜器组合的彩绘版本' },
        { src: 'images/gallery/badge_2.jpg', title: '金属徽章 · 款式二', desc: '《青铜遗韵》文创 · 金属徽章：鼎器纹样款' },
        { src: 'images/gallery/badge_3.jpg', title: '金属徽章 · 款式三', desc: '《青铜遗韵》文创 · 金属徽章：线描纹样款' },
        { src: 'images/gallery/bag_2.jpg', title: '手提纸袋 · 设计二', desc: '《青铜遗韵》文创 · 手提纸袋：线描款包装' },
        { src: 'images/gallery/bag_3.jpg', title: '手提纸袋 · 设计三', desc: '《青铜遗韵》文创 · 手提纸袋：青绿款包装' },
        { src: 'images/gallery/keychain_1.jpg', title: '钥匙扣 · 款式一', desc: '《青铜遗韵》文创 · 钥匙扣：青铜器造型金属挂件' },
        { src: 'images/gallery/keychain_2.jpg', title: '钥匙扣 · 款式二', desc: '《青铜遗韵》文创 · 钥匙扣：瑞兽纹样款' },
        { src: 'images/gallery/keychain_3.jpg', title: '钥匙扣 · 款式三', desc: '《青铜遗韵》文创 · 钥匙扣：青绿彩绘款' },
        { src: 'images/gallery/mousepad_1.jpg', title: '鼠标垫 · 一', desc: '《青铜遗韵》文创 · 鼠标垫：青铜纹样桌面衍生' },
        { src: 'images/gallery/mousepad_2.jpg', title: '鼠标垫 · 二', desc: '《青铜遗韵》文创 · 鼠标垫：线描纹样款' },
        { src: 'images/gallery/mousepad_3.jpg', title: '鼠标垫 · 三', desc: '《青铜遗韵》文创 · 鼠标垫：彩绘款' },
        { src: 'images/gallery/wall_ad_2.jpg', title: '挂墙广告 · 二', desc: '《青铜遗韵》文创 · 挂墙广告：空间展示效果' }
      ]
    },
    {
      slug: 'yumeng',
      group: '工作室 IP · 商业视觉', en: 'STUDIO IP & COMMERCIAL', portrait: false,
      intro: '「宇梦造物」工作室品牌 VI、IP 吉祥物与《锦息》产品概念短片的视觉提案（AI 视觉 + 版式设计 · 工作室自研提案）。',
      items: [
        { src: 'assets/images/yumeng_vi_identity.jpg', title: '《宇梦造物》工作室 VI 视觉', desc: '工作室品牌基础系统：标志、名片、文件夹、色卡与印刷物料视觉' },
        { src: 'assets/images/yumeng_ip_mascot.jpg', title: '《宇梦造物》IP 吉祥物 · 星礼', desc: '3D 角色 IP：暗色礼官造型 + 全息头部，工作室人格化形象' },
        { src: 'assets/images/jinxi_keyframe_01_drop.jpg', title: '《锦息》产品概念短片 · 关键帧一', desc: '金色香液滴入水面、东方纹样随涟漪展开的产品概念镜头' },
        { src: 'assets/images/jinxi_keyframe_02_bottle.jpg', title: '《锦息》产品概念短片 · 关键帧二', desc: '产品与光雾氛围的概念镜头，商业向产品视觉提案' }
      ]
    },
    {
      slug: 'creatures',
      group: 'AI 角色 · 怪物设定', en: 'AI CHARACTERS · CREATURES', portrait: false,
      intro: 'AI 角色设计：从木偶、缚灵到绒毛 IP 与八臂黄鸡佛，含正 / 侧 / 背三视图与设定变体。',
      items: [
        { src: 'assets/images/assets4/doll_wood_girl.jpg', title: '木质人偶少女 · 三视图', desc: '木纹质感人偶角色，铜铃发饰与破布长裙，正 / 侧 / 背三视图' },
        { src: 'assets/images/assets4/bell_monster.jpg', title: '铜铃缚灵 · 三视图', desc: '身背铜铃与木架缚具的鬼怪角色，正 / 侧 / 背三视图与面部特写' },
        { src: 'assets/images/assets4/plush_sailor.jpg', title: '独眼绒毛怪 · 水手服三视图', desc: '黑色绒毛独眼 IP 角色，藏蓝水手服造型，正 / 侧 / 背三视图' },
        { src: 'assets/images/assets4/plush_bunny.jpg', title: '缝线布偶兔 · 三视图', desc: '灰色缝线布偶兔角色，红色补丁与 X 形眼睛，三视图' },
        { src: 'assets/images/assets4/suit_antler.jpg', title: '鹿角独眼怪 · 西装三视图', desc: '鹿角独眼绒毛角色，深蓝条纹西装造型，三视图' },
        { src: 'assets/images/assets4/pink_antler.jpg', title: '鹿角绒毛少女 · 开衫三视图', desc: '浅粉绒毛鹿角角色，针织开衫与碎花长裙，三视图' },
        { src: 'assets/images/assets4/dog_demon_a.jpg', title: '黑犬魔将 · 设定 A', desc: '黑犬魔将全身设定：骨杖、青焰灯笼与披风造型' },
        { src: 'assets/images/assets4/dog_demon_b.jpg', title: '黑犬魔将 · 设定 B', desc: '黑犬魔将另一角度设定：翼、锁链与青焰光源' },
        { src: 'assets/images/assets4/chicken_general.jpg', title: '黄鸡武将 · 单体设定', desc: 'Q 版黄鸡武将，黑红焰纹战袍与紫色宝珠' },
        { src: 'assets/images/assets4/chicken_buddha_a.jpg', title: '八臂黄鸡佛 · 设定 A', desc: '八臂黄鸡佛概念：佛光背环、经轮与多臂造型' },
        { src: 'assets/images/assets4/chicken_buddha_b.jpg', title: '八臂黄鸡佛 · 设定 B', desc: '八臂黄鸡佛概念变体：紫色背景与金属质感细化' }
      ]
    },
    {
      slug: 'realfig',
      group: 'AI 写实人物 · 三视图', en: 'AI REALISTIC FIGURES', portrait: false,
      intro: '写实向 AI 人物：面部特写 + 正 / 侧 / 背三视图，用于短剧角色定妆与一致性测试。',
      items: [
        { src: 'assets/images/assets4/real_male_denim.jpg', title: '写实男性 · 牛仔衬衫三视图', desc: '写实向男性角色：面部特写 + 正 / 侧 / 背三视图，牛仔衬衫造型' },
        { src: 'assets/images/assets4/real_male_hoodie.jpg', title: '写实男性 · 黑卫衣三视图', desc: '写实向男性角色：黑色字母卫衣 + 卡其长裤，三视图与面部特写' }
,
        { src: 'assets/images/assets4/real_male_tattoo.jpg', title: '写实男性 · 光头肌肉男三视图', desc: '写实向角色：面部特写 + 正 / 侧 / 背三视图，黑金刺绣 T 恤与金链' },
        { src: 'assets/images/assets4/real_male_mech.jpg', title: '写实男性 · 银发机械臂三视图', desc: '写实向角色：银发、机械臂与夹克造型，正 / 侧 / 背三视图' }
      ]
    },,
    {
      slug: 'beastlore',
      group: 'AI 神兽 · 设定稿', en: 'BEAST LORE & CONCEPT', portrait: false,
      intro: '工笔风神兽设定：王簪枝、墨角、水墨麒麟、诡翼虎与重明鸟，附材质与部位标注。',
      items: [
        { src: 'assets/images/assets4/beast_wangzan.jpg', title: '王簪枝 · 森罗生灵设定', desc: '工笔神兽设定稿：枯木枝角、云蚕丝鬃毛，附材质标注与头 / 尾 / 腿细节' },
        { src: 'assets/images/assets4/beast_inkhorn.jpg', title: '墨角神兽 · 设定稿', desc: '黑红双色神兽设定：骨质面甲、飘渺灵烟与鎏金纹样，附部位标注' },
        { src: 'assets/images/assets4/beast_inkqilin.jpg', title: '水墨神兽 · 设定稿', desc: '水墨风神兽设定：古骨面甲、暗红筋骨与鎏金饰环' },
        { src: 'assets/images/assets4/beast_qilin.jpg', title: '水墨麒麟 · 设定稿', desc: '水墨麒麟设定稿：骨质面甲、灵烟与铜质鎏金细节' },
        { src: 'assets/images/assets4/beast_wingtiger.jpg', title: '诡翼虎 · 设定稿', desc: '《诡翼虎》神兽设定：墨色羽翼、古金饰件与善恶寓意题记' },
        { src: 'assets/images/assets4/beast_chongming.jpg', title: '重明鸟 · 设定稿', desc: '《重明》神兽设定：橙蓝火焰鬃毛、鳞纹与金饰' }
      ]
    },
    {
      slug: 'ghostlore',
      group: 'AI 鬼怪 · 民俗设定', en: 'GHOST LORE & FOLK', portrait: false,
      intro: '鬼故事向设定：兔面傀、吊铃索命、轿魂娘与引魂幡，民俗恐怖题材的角色设计。',
      items: [
        { src: 'assets/images/assets4/ghost_rabbit.jpg', title: '兔面傀 · 鬼戏设定', desc: '民俗鬼怪设定：兔面具木偶与红绳牵线、破旗鬼寺氛围' },
        { src: 'assets/images/assets4/ghost_bell.jpg', title: '吊铃索命 · 设定', desc: '鬼故事设定：夜行招魂者，铃铛符纸与幽蓝鬼火' },
        { src: 'assets/images/assets4/ghost_bride.jpg', title: '轿魂娘 · 设定', desc: '鬼故事设定：轿中女鬼，蛛足与红盖头、白袍长爪' },
        { src: 'assets/images/assets4/ghost_banner.jpg', title: '引魂幡 · 设定', desc: '鬼故事设定：引魂幡与白袍鬼影，幡旗招魂意象' }
      ]
    },
    {
      slug: 'demonwar',
      group: 'AI 妖魔 · 战士设定', en: 'DEMON WARRIORS', portrait: false,
      intro: '妖魔化战士概念：白狼战将、蛇相僧与狮面妖将，写实风怪物角色设计。',
      items: [
        { src: 'assets/images/assets4/demon_wolf.jpg', title: '白狼战将', desc: '白狼战士概念：狼首、尖刺甲与长柄战刀，暗色战场' },
        { src: 'assets/images/assets4/demon_snake.jpg', title: '蛇相僧', desc: '蛇首人身僧侣概念：佛珠、僧袍与盘绕蛇身' },
        { src: 'assets/images/assets4/demon_lion.jpg', title: '狮面妖将', desc: '狮面妖将概念：粉鬃狮首、金甲巨刀与山城场景' }
      ]
    },
    {
      slug: 'plushtoy',
      group: 'AI 玩偶 · 毛绒设计', en: 'PLUSH TOY DESIGN', portrait: false,
      intro: '毛绒玩偶设计：独眼红绒、蝙蝠紫绒与花冠紫绒怪，含正 / 侧 / 背视图。',
      items: [
        { src: 'assets/images/assets4/plush_red.jpg', title: '独眼红绒玩偶 · 三视图', desc: '毛绒玩偶设计：红色绒毛、独眼与缝线，正 / 侧 / 背三视图' },
        { src: 'assets/images/assets4/plush_bat.jpg', title: '蝙蝠紫绒玩偶 · 三视图', desc: '毛绒玩偶设计：紫色蝙蝠耳、独眼与钥匙孔肚皮' },
        { src: 'assets/images/assets4/plush_flower.jpg', title: '花冠紫绒怪 · 双视图', desc: '毛绒玩偶设计：花冠、长舌与藤蔓尾巴的紫色怪物' }
      ]
    }
  ];

  /* ==================== 数据（伍 · 创作过程 / 工作流） ==================== */
  var PROCESS_STEPS = [
    { num: '01', name: '故事与定调', desc: '写清谁想做什么、被什么拦住、最后怎样选择。' },
    { num: '02', name: '美术资产制作', desc: '找服饰和道具依据，对照角色近景、正侧背和场景比例。' },
    { num: '03', name: '分镜初稿与生成', desc: '设计景别、视线和动作，按段落出一整版看节奏。' },
    { num: '04', name: '补镜与后期制作', desc: '对照前后镜头，补动作、视线或反应，再处理声音和节奏。' },
    { num: '05', name: '交互作品', desc: '在 TouchDesigner 或 Processing 中把动作和声音变成实时反馈。' }
  ];

  /* 创作过程图片组（按项目聚类加前缀，AI 强相关分组置顶） */
  var PROCESS_GALLERY = [
    {
      slug: 'concept',
      group: '绣藏 · 角色与镜头', en: 'XIUZANG CONCEPT & PV', portrait: false,
      intro: '对照染婆两次握手的镜头，再看蓝色布纹怎样从服饰延伸到战斗场景。',
      items: [
        { src: 'images/film-notes/xiuzhang-44.jpg', title: '《绣藏》染婆 · 项圈与垂珠', desc: '深色衣料衬出银色项圈和红珠，紧接着切到孩子的手。' },
        { src: 'images/film-notes/xiuzhang-70.jpg', title: '《绣藏》握手 · 这次换他照顾她', desc: '这次墨尘扶着她。过去照料他的人，已经记不清歌唱到哪一句。' },
        { src: 'assets/images/bulk/xiuzang_pv_01.jpg', title: '《绣藏》PV 静帧 · 乘兽飞行', desc: '《绣藏》PV 成片静帧 · 角色与场景构图' },
        { src: 'assets/images/bulk/xiuzang_pv_02.jpg', title: '《绣藏》影像素材 · 羽翼同行', desc: '角色与场景构图参考，紫色羽翼衬托两人的轮廓。' },
        { src: 'assets/images/bulk/xiuzang_pv_03.jpg', title: '《绣藏》PV 静帧 · 染婆护人', desc: '布浪在桥上卷起，把墨染域的手艺变成保护人的力量。' },
        { src: 'assets/images/bulk/xiuzang_pv_04.jpg', title: '《绣藏》影像素材 · 对峙', desc: '蓝灰色宽袖和深色硬甲把两人区分开来。' }
,
        { src: 'assets/images/xiuzang/xiuzang_char_01.jpg', title: '染婆 / 柒婆 · 三视图', desc: '提示词：分屏角色设定图（纯白背景）：左侧脸部与手部特写（眼窝深陷、靛蓝灵焰、树皮般双手、靛蓝灵液），右侧正/侧/背三视图。古代东方织者，靛蓝蜡染记忆的化身，银色鬃发如墨迹，围裙为半透明琥珀玉蜡层叠。山海经美学、写实 CG、UE5 Path Tracing、8K 材质；棚拍柔光、纯白背景。--ar 3:2 --v 6.0 --stylize 300' },
        { src: 'assets/images/xiuzang/xiuzang_char_02.jpg', title: '墨尘 · 三视图 01', desc: '提示词：年龄：十九岁青年；身形：清瘦、站姿微微前倾，像在倾听什么；面容：清秀，颧骨微高，皮肤因常年染布带淡靛蓝；眼睛：清澈但带一丝恍惚；泪痣：左眼下方一颗明显的泪痣；手部：双手带淡淡靛蓝、指甲缝残染料；服饰：靛蓝粗布衣裳，衣上有一处苏璃绣的「三个小人」；随身：破旧磨损的「心痕日记」' },
        { src: 'assets/images/xiuzang/xiuzang_char_09.jpg', title: '苏璃 · 三视图', desc: '提示词：年龄：十八岁少女；身形：纤细、站姿端正如瓷器；面容：精致如瓷、五官完美对称，眼神带一丝空洞；服饰：自己绣的衣裳、绣满花；衣角绣着「三个小人」；手部：修长、指尖有细小针眼；特殊：动真情时皮肤微泛石灰色，已有细石斑点' },
        { src: 'assets/images/xiuzang/xiuzang_char_13.jpg', title: '绣娘 · 三视图', desc: '提示词：分屏角色设定图（纯白背景）：左侧面部特写（23 岁东方绣娘——扁平面部如古画、半垂细长三角凤眼、无高光的琥珀色哑光瞳、平眉骨），右侧正/侧/背三视图。传统刺绣服饰，3D 风格化动漫脸；白色背景。--ar 3:2' },
        { src: 'assets/images/xiuzang/xiuzang_scene_detection.jpg', title: '《绣藏》场景 · 检测室', desc: '地下圆形检测室：中央检测台，两侧金色圆环装置，冷白顶光与金属管线。提示词：ancient sci-fi ritual detection chamber, circular stone hall with ornate golden rings, floating glowing tablet at center, volumetric top light, dark teal and gold palette, ultra detailed, cinematic, Unreal Engine 5 --ar 16:9' },
        { src: 'assets/images/xiuzang/xiuzang_scene_cultivation.jpg', title: '《绣藏》场景 · 培养室', desc: '弧顶培养室：成排培养舱泛蓝金光，地面与穹顶布满微光粒子，远处壁面暗影中有巨兽轮廓。提示词：vast cultivation hall with rows of glowing pods, blue-gold bioluminescence, curved ornate ceiling, tiny drifting particles, mysterious scale, cinematic wide shot, eastern fantasy, Unreal Engine 5 --ar 16:9' },
        { src: 'assets/images/xiuzang/xiuzang_scene_library.jpg', title: '《绣藏》场景 · 藏忆阁', desc: '古木藏书阁：层叠书架与抽屉、地板上的蓝色法阵光纹，窗外暖光。提示词：ancient library of memories, tall wooden shelves full of scrolls and boxes, glowing blue magical circle on floor, warm window light, wood and gold details, cinematic, eastern fantasy, Unreal Engine 5 --ar 16:9' },
        { src: 'assets/images/xiuzang/xiuzang_scene_hall.jpg', title: '《绣藏》场景 · 圆形机关厅', desc: '圆形石质机关厅：穹顶环形浮雕与齿轮结构，中央悬浮机关与符文光阵。提示词：circular ancient mechanism hall, concentric stone gears and carved rings above, floating core with runic light, dark bronze and blue glow, cinematic, eastern fantasy, Unreal Engine 5 --ar 16:9' },
        { src: 'assets/images/xiuzang/xiuzang_concept_scenes.jpg', title: '概念设计 · 场景表（飞书）', desc: '场景「废料场 / 检测室」，含提示词与外景列' },
        { src: 'assets/images/xiuzang/xiuzang_concept_props.jpg', title: '概念设计 · 道具表（飞书）', desc: '道具「转运舱 / 小检测器 / 营养液」' },
        { src: 'assets/images/xiuzang/xiuzang_story_pv2.jpg', title: '分镜资产 · PV预告 / 第2集（飞书表格）', desc: '《绣藏》分镜副本表格：镜号 / 草图画面 / 景别 / 角度运镜' },
        { src: 'assets/images/xiuzang/xiuzang_story_ep1.jpg', title: '分镜资产 · 第1集（飞书表格）', desc: '《绣藏》分镜副本：第 1 集分镜表格与草图' },
        { src: 'assets/images/xiuzang/xiuzang_story_ep3.jpg', title: '分镜资产 · 第3集（飞书表格）', desc: '《绣藏》分镜副本：第 3 集分镜表格' },
        { src: 'assets/images/xiuzang/xiuzang_story_chars.jpg', title: '分镜资产 · 角色表（飞书表格）', desc: '《绣藏》分镜角色表：纹傀 / 三岁墨尘 / 墨尘 / 路人等角色设定' }
      ]
    },
    {
      slug: 'charsheet',
      group: 'AI · 角色三视图', en: 'CHARACTER CONSISTENCY', portrait: true,
      intro: 'AI 漫剧前期定妆与换装测试：通过面部特写 + 正侧背三视图锚定同一角色，控制多镜头一致性。',
      items: [
        { src: 'assets/images/xiuzang/xiuzang_char_01.jpg', title: '染婆 / 柒婆 · 三视图', desc: '提示词：分屏角色设定图（纯白背景）：左侧脸部与手部特写（眼窝深陷、靛蓝灵焰、树皮般双手、靛蓝灵液），右侧正/侧/背三视图。古代东方织者，靛蓝蜡染记忆的化身，银色鬃发如墨迹，围裙为半透明琥珀玉蜡层叠。山海经美学、写实 CG、UE5 Path Tracing、8K 材质；棚拍柔光、纯白背景。--ar 3:2 --v 6.0 --stylize 300' },
        { src: 'assets/images/xiuzang/xiuzang_char_02.jpg', title: '墨尘 · 三视图 01', desc: '提示词：年龄：十九岁青年；身形：清瘦、站姿微微前倾，像在倾听什么；面容：清秀，颧骨微高，皮肤因常年染布带淡靛蓝；眼睛：清澈但带一丝恍惚；泪痣：左眼下方一颗明显的泪痣；手部：双手带淡淡靛蓝、指甲缝残染料；服饰：靛蓝粗布衣裳，衣上有一处苏璃绣的「三个小人」；随身：破旧磨损的「心痕日记」' },
        { src: 'assets/images/xiuzang/xiuzang_char_03.jpg', title: '墨尘 · 三视图 02', desc: '提示词：年龄：十九岁青年；身形：清瘦、站姿微微前倾，像在倾听什么；面容：清秀，颧骨微高，皮肤因常年染布带淡靛蓝；眼睛：清澈但带一丝恍惚；泪痣：左眼下方一颗明显的泪痣；手部：双手带淡淡靛蓝、指甲缝残染料；服饰：靛蓝粗布衣裳，衣上有一处苏璃绣的「三个小人」；随身：破旧磨损的「心痕日记」' },
        { src: 'assets/images/xiuzang/xiuzang_char_04.jpg', title: '墨尘 · 三视图 03', desc: '提示词：年龄：十九岁青年；身形：清瘦、站姿微微前倾，像在倾听什么；面容：清秀，颧骨微高，皮肤因常年染布带淡靛蓝；眼睛：清澈但带一丝恍惚；泪痣：左眼下方一颗明显的泪痣；手部：双手带淡淡靛蓝、指甲缝残染料；服饰：靛蓝粗布衣裳，衣上有一处苏璃绣的「三个小人」；随身：破旧磨损的「心痕日记」' },
        { src: 'assets/images/xiuzang/xiuzang_char_05.jpg', title: '幽鸩 · 三视图 01', desc: '提示词：年龄：十九岁青年（外貌与墨尘几乎相同）；身形：与墨尘一致，但站姿笔直如刀，带杀伐之气；面容：与墨尘一模一样，眼神冷漠如冰，偶闪痛苦；泪痣：左眼下方相同位置；服饰：永恒阁执法者暗色长袍，紧束、行动无声；特殊：胸腔有机械运转的细微声；伤口：三处圆形旧伤' },
        { src: 'assets/images/xiuzang/xiuzang_char_06.jpg', title: '幽鸩 · 三视图 02', desc: '提示词：年龄：十九岁青年（外貌与墨尘几乎相同）；身形：与墨尘一致，但站姿笔直如刀，带杀伐之气；面容：与墨尘一模一样，眼神冷漠如冰，偶闪痛苦；泪痣：左眼下方相同位置；服饰：永恒阁执法者暗色长袍，紧束、行动无声；特殊：胸腔有机械运转的细微声；伤口：三处圆形旧伤' },
        { src: 'assets/images/xiuzang/xiuzang_char_07.jpg', title: '幽鸩 · 三视图 03', desc: '提示词：年龄：十九岁青年（外貌与墨尘几乎相同）；身形：与墨尘一致，但站姿笔直如刀，带杀伐之气；面容：与墨尘一模一样，眼神冷漠如冰，偶闪痛苦；泪痣：左眼下方相同位置；服饰：永恒阁执法者暗色长袍，紧束、行动无声；特殊：胸腔有机械运转的细微声；伤口：三处圆形旧伤' },
        { src: 'assets/images/xiuzang/xiuzang_char_08.jpg', title: '幽鸩 · 三视图 04', desc: '提示词：年龄：十九岁青年（外貌与墨尘几乎相同）；身形：与墨尘一致，但站姿笔直如刀，带杀伐之气；面容：与墨尘一模一样，眼神冷漠如冰，偶闪痛苦；泪痣：左眼下方相同位置；服饰：永恒阁执法者暗色长袍，紧束、行动无声；特殊：胸腔有机械运转的细微声；伤口：三处圆形旧伤' },
        { src: 'assets/images/xiuzang/xiuzang_char_09.jpg', title: '苏璃 · 三视图', desc: '提示词：年龄：十八岁少女；身形：纤细、站姿端正如瓷器；面容：精致如瓷、五官完美对称，眼神带一丝空洞；服饰：自己绣的衣裳、绣满花；衣角绣着「三个小人」；手部：修长、指尖有细小针眼；特殊：动真情时皮肤微泛石灰色，已有细石斑点' },
        { src: 'assets/images/xiuzang/xiuzang_char_10.jpg', title: '公输烬 · 三视图', desc: '提示词：年龄：外表中年男子，实际八百岁；身形：挺拔、站姿如执炬者；面容：清癯、眉骨高耸，眉宇间带疲惫与愧疚；眼神：时而坚定、时而冷锐、时而痛苦；服饰：素白长袍、无装饰；手部：干净但手指不自觉轻颤；周围：身边永远有一个少女投影' },
        { src: 'assets/images/xiuzang/xiuzang_char_11.jpg', title: '青葛 · 三视图', desc: '提示词：分屏角色设定图（纯白背景）：左侧面部特写（约三十岁的东方幻想女性「封忆师」——白麻般半透肌肤、颊边淡靛蓝染痕、眼角三道细纹、灰蓝双瞳），右侧正/侧/背三视图。3D 风格化动漫脸、传统中国特征；白色背景、柔光。--ar 3:2' },
        { src: 'assets/images/xiuzang/xiuzang_char_12.jpg', title: '阿青 · 三视图', desc: '提示词：分屏角色设定图（纯白背景）：左侧面部特写（20 岁东方少年「魂儡」——圆方脸、单眼皮、塌鼻梁、微张嘴唇、左颊浅疤、灰白瞳泛淡靛蓝光），右侧正/侧/背三视图。3D 风格化动漫脸；白色背景。--ar 3:2' },
        { src: 'assets/images/xiuzang/xiuzang_char_13.jpg', title: '绣娘 · 三视图', desc: '提示词：分屏角色设定图（纯白背景）：左侧面部特写（23 岁东方绣娘——扁平面部如古画、半垂细长三角凤眼、无高光的琥珀色哑光瞳、平眉骨），右侧正/侧/背三视图。传统刺绣服饰，3D 风格化动漫脸；白色背景。--ar 3:2' },
        { src: 'assets/images/xiuzang/xiuzang_char_14.jpg', title: '阿烜 · 三视图', desc: '《绣藏》角色定妆三视图（飞书概念设定）' },
        { src: 'assets/images/xiuzang/xiuzang_char_15.jpg', title: '卖花女 · 三视图 01', desc: '《绣藏》角色定妆三视图（飞书概念设定）' },
        { src: 'assets/images/xiuzang/xiuzang_char_16.jpg', title: '卖花女 · 三视图 02', desc: '《绣藏》角色定妆三视图（飞书概念设定）' },
        { src: 'assets/images/xiuzang/xiuzang_char_17.jpg', title: '卖花女 · 三视图 03', desc: '《绣藏》角色定妆三视图（飞书概念设定）' },
        { src: 'assets/images/xiuzang/xiuzang_char_18.jpg', title: '得图谱小孩 · 三视图', desc: '《绣藏》角色定妆三视图（飞书概念设定）' },
        { src: 'assets/images/xiuzang/xiuzang_char_19.jpg', title: '说书人 · 三视图', desc: '《绣藏》角色定妆三视图（飞书概念设定）' }
      ]
    },
    {
      slug: 'prompt',
      group: '即梦 · 提示词记录', en: 'PROMPTS & GENERATION LOG', portrait: false,
      intro: '提示词与产出画面一一对应的迭代记录，聚焦机位、光影氛围与空间构图控制。',
      items: [
        { src: 'images/process/prompt_1.jpg', title: '即梦生成记录 · 提示词（一）', desc: '提示词 ↔ 产出画面一一对应：镜头空间、摄影机位置、光影设定' },
        { src: 'images/process/prompt_2.jpg', title: '即梦生成记录 · 提示词（二）', desc: '提示词 ↔ 产出画面一一对应：继续迭代的场景与角色镜头' }
      ]
    },
    {
      slug: 'storyboard',
      group: '铁火生花 · 分镜脚本', en: 'IRON FIRE STORYBOARD', portrait: false,
      intro: '《铁火生花》V1 定稿分镜：逐镜拆解景别、运镜、时长与音效节点。',
      items: [
        { src: 'images/process/storyboard_1.jpg', title: '《铁火生花》分镜脚本 · 第一页', desc: '核心创意、时长规划、概念与立意、镜头表格（V1 定稿）' },
        { src: 'images/process/storyboard_2.jpg', title: '《铁火生花》分镜脚本 · 第二页', desc: '分镜画面与镜号表格：景别 / 运镜 / 时长 / 音效' },
        { src: 'images/process/storyboard_3.jpg', title: '《铁火生花》分镜脚本 · 第三页', desc: '逐镜拆解与执行标注' },
        { src: 'images/process/storyboard_4.jpg', title: '《铁火生花》分镜脚本 · 第四页', desc: '末段镜头与场次收束' }
      ]
    },
    {
      slug: 'td',
      group: 'TD · 交互节点界面', en: 'TOUCHDESIGNER WORKFLOW', portrait: false,
      intro: 'TouchDesigner 实时粒子、Feedback 反馈合成与流体交互的工程节点实拍。',
      items: [
        { src: 'images/process/td_1.jpg', title: 'TD 节点网络 · 粒子系统', desc: 'TouchDesigner 实时粒子节点网络（工程界面实拍）' },
        { src: 'images/process/td_2.jpg', title: 'TD 节点网络 · 反馈与合成', desc: 'Feedback / Composite 节点链路搭建过程' },
        { src: 'images/process/td_3.jpg', title: 'TD 节点网络 · 图案生成', desc: '图案生成与色彩映射节点网络' },
        { src: 'images/process/td_4.jpg', title: 'TD 节点网络 · 流体交互', desc: '流体交互效果节点网络与实时预览' }
      ]
    },
    {
      slug: 'fanart',
      group: '二创练习 · 非商用海报', en: 'FAN-ART POSTERS (PRACTICE)', portrait: false,
      intro: 'AI 群像构图与电影感压字排版的个人二创练习，仅作学习展示，非商用。',
      items: [
        { src: 'images/process/ultra_poster_1.jpg', title: '《GALAXY GUARDIANS》二创海报', desc: 'AI 二创练习 · 非商用：战队式群像海报，字体与人物层次排版' },
        { src: 'images/process/ultra_poster_2.jpg', title: '《ULTRAAX》二创海报', desc: 'AI 二创练习 · 非商用：大标题压字与英雄群像构图' },
        { src: 'images/process/ultra_poster_3.jpg', title: '《NOVA FORCE》二创海报', desc: 'AI 二创练习 · 非商用：竖版电影海报，冷色调与光效设计' },
        { src: 'images/process/ultra_poster_4.jpg', title: '《GALAXY GUARDIANS》二创海报 · 二', desc: 'AI 二创练习 · 非商用：另一版群像构图与色彩方案' }
,
        { src: 'assets/images/assets4/fanart_dogs_a.jpg', title: '火影狗 · 服化设定（非商用二创）', desc: 'AI 二创练习：以犬类角色重绘忍者服化，12 套造型对照，非商用' },
        { src: 'assets/images/assets4/fanart_dogs_b.jpg', title: '火影狗 · 发型配色设定（非商用二创）', desc: 'AI 二创练习：24 种发色/发型变体对照，非商用' }
      ]
    },
    {
      slug: 'overview',
      group: '通用 · 工作流总览', en: 'WORKFLOW OVERVIEW', portrait: false,
      intro: '横向对照《铁火生花》《绣藏》《山歌回音壁》三个项目的制作路径与关键产出物。',
      items: [
        { src: 'assets/images/workflow-overview.svg', title: '创作路径 · 三个项目的制作展开', desc: '《铁火生花》《绣藏》《山歌回音壁》各自的制作路径与对应材料；不同作品按主题选择制作方式。' }
      ]
    }
  ];

  /* 创作过程：文案摘录 */
  var PROCESS_QUOTES = [
    {
      title: '创作灵感 · 创意来源',
      src: '《铁火生花》创作阐述',
      text: '第一次看打铁花，是屏幕上一段影像：1600℃ 的铁水被木棒击向夜空，半秒里炸成漫天星雨……铁是硬的、滚烫的、会冷却的；花是柔的、静的、会再开的。我们想把这个矛盾收进一个词，于是有了《铁火生花》——不写铁花如何熄灭，而写它如何生花。',
      foot: '技术上以 TouchDesigner 实时生成为核心：火花、锤打、涟漪、莲火四种视觉元素被转译为 GPU 粒子与图像粒子；观众的手势与位置实时驱动画面——靠近，星火聚拢；挥手，铁花迸发；伸手，莲在掌中绽开。'
    },
    {
      title: '技术展示 · 工程化选片说明',
      src: '《铁火生花》成片自动化说明',
      text: '技术展示段由 4 条录屏各出一条：选片不是凭感觉——把候选片段的平均 R/G/B、亮度、边缘能量算成特征向量，再按「最大最小距离」挑一组彼此差最远的，保证四个画面真的不同。',
      foot: '入点同样量化：先做逐秒亮度 / 细节曲线，再取每条曲线里效果最饱满、且不跨越录屏内部跳变点的 6 秒；源 2496×1440 只裁底部 36px 成 16:9，Lanczos 缩放到 1080p，单次 h264_nvenc 编码。'
    },
    {
      title: '剪辑文案 · 叙事拆解',
      src: '东方美学视觉剪辑笔记',
      text: '全片 100% 是 CG / 数字粒子特效，叙事弧线非常清楚：火 → 打铁花 → 金莲 → 落水。天然的「淬炼—碎裂—重生/开花」三段式隐喻，文案不是「提炼」而是「赋予」。',
      foot: '发布文案方向（东方美学 · 治愈向）：「一束火落下来，是开端。被击碎的那一刻，万点金光散成星辰。而后它们沉进水面，开成了莲。」'
    }
  ];

  /* 创作过程：文档（PDF 新窗口打开） */
  var PROCESS_DOCS = [
    {
      href: fileUrl('docs/ironfire_storyboard.pdf'), meta: '分镜 · 0.5 MB', tag: '分镜脚本',
      title: '《铁火生花》分镜脚本 V1',
      desc: '打铁花非遗数字装置成片的分镜脚本：镜头、时间码与画面说明逐镜编排。',
      foot: 'DOCX 原件 · 2026.10.07'
    },
    {
      href: fileUrl('docs/ironfire_ai_tools.pdf'), meta: '参赛附件', tag: 'AI 工具说明',
      title: '人工智能工具使用情况说明',
      desc: '参赛提交材料：全流程各环节所用 AI 工具、用途与使用方式说明。',
      foot: '第十四届全国大学生数媒竞赛 · 参赛附件'
    }
  ];

  /* ==================== 数据（陆 · 文字与策划） ==================== */
  var WRITING_DOCS = [
    {
      href: fileUrl('docs/daozang_worldbuilding.pdf'), meta: '191 页 · 2.0 MB', tag: '世界观设定',
      title: '《道藏三千：非遗证道录》完整设定集',
      desc: '蜡染会消耗记忆，刺绣牵动情感。四域匠人拿什么换来文明的延续？',
      foot: '《绣藏》AI 漫剧 · 世界观文档'
    },
    {
      href: fileUrl('docs/xiuzang_pv_storyboard.pdf'), meta: '分镜原稿 · 30 页 · 2.6 MB', tag: '分镜脚本',
      title: '《绣藏》PV 分镜',
      desc: '预告片前期分镜。对照人物的动作和反应，查看哪些镜头推动了故事。',
      foot: '《绣藏》AI 漫剧 · 分镜'
    },
    {
      href: fileUrl('docs/xiuzang_script.pdf'), meta: '剧本 · 0.4 MB', tag: '剧本',
      title: '《绣藏》预告片剧本',
      desc: '3 分 15 秒预告片剧本稿，包含染婆、幽鸩和苏璃的故事。成片经过取舍，时长 2 分 56 秒。',
      foot: '《绣藏》AI 漫剧 · 剧本'
    },
    {
      href: fileUrl('docs/ironfire_storyboard.pdf'), meta: '分镜 · 0.5 MB', tag: '分镜脚本',
      title: '《铁火生花》分镜脚本 V1',
      desc: '打铁花非遗数字装置成片分镜（与创作过程板块同源）。',
      foot: '数媒竞赛参赛 · 附件分镜'
    },
    {
      href: fileUrl('docs/qiehuang_script.pdf'), meta: '剧本 · 0.2 MB', tag: '剧本',
      title: '《茄皇》剧本',
      desc: '泡面品牌创意短片剧本：线性叙事与暖调视听语言设计。',
      foot: '大二 · 视听语言课程结课'
    },
    {
      href: fileUrl('docs/zaoba_script.pdf'), meta: '剧本 · 0.2 MB', tag: '剧本',
      title: '《这个早八不太好上》剧本',
      desc: '校园题材短片剧本。',
      foot: '大二 · 视听语言课程'
    },
    {
      href: fileUrl('docs/douyin_operations_report.pdf'), meta: '运营报告 · 0.3 MB', tag: '运营方案',
      title: '新媒体账号运营报告',
      desc: '抖音账号运营实践与复盘报告：定位、内容、数据与迭代。',
      foot: '大二 · 融媒体课程 · 小组合作'
    },
    {
      href: fileUrl('docs/shiyun_business_plan.pdf'), meta: '商业计划 · 0.5 MB', tag: '商业计划书',
      title: '《食韵中华》商业计划书',
      desc: '互联网+ 高教主赛道参赛商业计划书：项目定位、模式与运营规划。',
      foot: '大二（上）· 综合创作课程'
    },
    {
      href: fileUrl('docs/dunhuang_project_plan.pdf'), meta: '项目章程 · 0.3 MB', tag: '项目管理',
      title: '项目管理章程与传播方案',
      desc: '《文化挪用视角下的敦煌文化数字媒体艺术研究》项目管理章程与传播方案。',
      foot: '大四专题 · 第三组（陈锦育等）'
    },
    {
      href: fileUrl('docs/yumeng_studio_ip_plan.pdf'), meta: 'PDF · 10 页', tag: '品牌提案',
      title: '《宇梦造物》工作室 IP 全案提案',
      desc: '工作室品牌定位、VI 基础系统、IP 吉祥物与商业短片视觉方向的全案提案（PDF）。',
      foot: '工作室项目 · 自研提案'
    },
    {
      href: fileUrl('docs/yumeng_jinxi_storyboard.pdf'), meta: '分镜 · PDF', tag: '分镜与提示词',
      title: '《锦息》分镜与提示词',
      desc: '产品概念短片的分镜规划、镜头描述与 AI 生成提示词记录。',
      foot: '商业向 AI 概念短片 · 分镜文档'
    }
  ];

  /* ==================== 数据（柒 · 技术代码） ==================== */
  var CODES = [
    {
      file: 'docs/code/build_v18.ps1', lang: 'PowerShell / ffmpeg',
      name: 'build_v18.ps1',
      title: '《铁火生花》成片自动化构建脚本',
      desc: 'ffmpeg 工程化脚本：分段剪接、滤镜图、字幕卡叠加与单次硬件编码，一键产出 2′44″ 成片。'
    },
    {
      file: 'docs/code/gen_cards.ps1', lang: 'PowerShell',
      name: 'gen_cards.ps1',
      title: '概念卡 / 字幕卡批量生成脚本',
      desc: '自动化批量制卡脚本：统一全片字卡排版与配色规范，显著提升视频后期出片效率。'
    },
    {
      file: 'docs/code/realtime_interactive.pde', lang: 'Processing',
      name: 'realtime_interactive.pde',
      title: '实时互动展示 · Processing 源文件',
      desc: '实时互动展示作业源码：交互式实时视觉（数字媒体技术3 课程）。'
    }
  ];

  /* TD 工程清单（.toe 过大不拷贝，仅文本说明） */
  var TD_PROJECTS = [
    {
      title: '《铁火生花》触碰交互工程（参赛源文件）',
      path: '参赛提交包 · TD 工程文件（.toe 源文件）',
      note: '仅展示工程结构与项目说明。',
      groups: [
        { name: '图像粒子跟随鼠标交互', items: ['主工程文件', '版本迭代文件'] },
        { name: '图片转湍流粒子效果', items: ['主工程文件', '版本迭代文件'] },
        { name: '沉浸式互动空间', items: ['主工程文件', '版本迭代文件'] },
        { name: '粒子拉线交互', items: ['主工程文件', '版本迭代文件'] }
      ]
    },
    {
      title: '沉浸式交互空间 · 课程练习工程',
      path: '大三（下）· 数字媒体技术4 · 课程作业',
      note: 'TouchDesigner 交互空间练习工程，仅展示说明。',
      groups: []
    }
  ];

  /* ==================== 数据（hero 精选作品快捷入口：2 AI + 1 获奖交互） ==================== */
  var FEATURED = [
    {
      href: '#work-ai_xiuzhang',
      title: '《绣藏》',
      sub: 'AI 漫剧预告片 · 2:56',
      award: '一个会遗忘的少年，和他没听完的摇篮曲。'
    },
    {
      href: '#work-ai_yangyangtang',
      title: '《盐阳叹》',
      sub: 'AI 神话短片 · 1:04',
      award: '廪君为族人开路，代价是失去所爱。'
    },
    {
      href: '#work-itd_shange',
      title: '《山歌回音壁》',
      sub: '声光互动装置',
      award: '中国好创意大赛 · 学术组国家级二等奖'
    }
  ];

  /* 项目说明只关联已能确认归属的材料；通用生成练习保留在过程区。 */
  var PROJECT_NOTES = {
    ai_xiuzhang: {
      world: '四域匠人靠手艺修行。染匠每用一次蜡染，就会淡忘一段往事里的感情。',
      setting: '旧文明崩塌后，幸存者靠四门手艺重建家园。刺绣消耗感情，烧窑耗去创作的热忱，木雕折损寿命。墨尘生活的墨染域以蜡染为生，染匠还记得发生了什么，却会失去当时的感受。永恒阁把这些代价收集起来，想让文明熬过下一场灾难。文明也许能留下，亲人之间的感情却在一点点消失。',
      focus: '忘了一个人的名字，还记得怎么爱他吗？',
      idea: '当时我看到的非遗短剧很少，想认真做一部。最先想清楚的是，蜡染在这个故事里能救谁，又会让谁失去什么。染婆用它护住墨尘，代价却是忘记了哄他睡觉的歌。我想把这段感情留在两个人的手上。',
      steps: [
        { at: 44, frame: 'images/film-notes/xiuzhang-46.56.jpg', title: '先看谁握着谁', text: '染婆俯下身，先是她的掌心贴着孩子的脸，再是两只手托住一只小手。切到端碗喝汤，墨尘已经长大，她还坐在他身边。' },
        { at: 61, frame: 'images/film-notes/xiuzhang-61.jpg', title: '让追逐停下来', text: '染婆掀起蓝色布浪挡住追兵。镜头从整座桥收回到两个人身上。刚刚撑起一片布海的人，现在连站都站不住了。' },
        { at: 70, frame: 'images/film-notes/xiuzhang-70.jpg', title: '把那双手再拍一次', text: '这次换墨尘握住她。她问“唱到哪儿啦”，画面还停在两个人的脸上。这里多等几秒，观众和墨尘一样，都在等她把下一句唱出来。' }
      ],
      after: '染婆忘了下一句，手却还记得怎么哄孩子。墨尘也记不住许多事，但这一次，他知道该握住她。',
      more: '角色调研与改编取舍',
      notes: [
        ['染坊里穿什么', '设定集第 152 页写了墨染域的日常。染坊劳作讲究耐脏，衣料常用靛蓝、深紫和鸦青。故事里，逸散的记忆还会在袖口和前襟留下色渍。一个人做了多久的染匠，看看旧衣服就知道。', 'images/film-notes/xiuzhang-49.jpg', '墨尘的蓝白袖纹与染婆的深色上衣'],
        ['从布纹到布浪', '对照贵州丹寨的苗族蜡染，蜡刀蘸蜂蜡画纹，入靛染色，去蜡后露出浅色花纹。成片把蓝白纹留在墨尘袖边。染婆护人时，同样的蓝沿桥面铺成布浪，让这门手艺从日常衣着走进了动作戏。'],
        ['染婆的轮廓', '原稿里她穿深色短褐，围裙上沾满洗不掉的染料。成片用了层叠的银色项圈和额前的红珠。远景能凭轮廓认人，近景透过珠帘还能看清眼神。银项圈可以和贵州剑河的苗族银饰对照，各地形制有别。片中整套衣装为架空设计。', 'images/film-notes/xiuzhang-44.jpg', '染婆的额前红珠和层叠项圈'],
        ['从分镜到成片', '墨尘的情形更特殊，他连亲人是谁都记不住。日记能提醒他去找哥哥幽鸩，却记不下相处的感觉。剧本里染婆说“手比脑子记得牢”。预告片用两次握手讲这句话。等染婆的手垂下，画面又闪回幼年的墨尘，随后才切到他和蒙面人的对峙。']
      ],
      refs: [['设定集 · 染婆小传第 74 页', 'docs/daozang_worldbuilding.pdf#page=74'], ['设定集 · 服饰第 152 页', 'docs/daozang_worldbuilding.pdf#page=152'], ['中国非遗网 · 丹寨蜡染', 'https://www.ihchina.cn/art/detail/id/24436.html'], ['中国非遗网 · 苗族银饰锻制技艺', 'https://www.ihchina.cn/Article/Index/detail?id=9874']],
      images: ['images/gallery/poster_xiuzang_2.jpg', 'images/gallery/poster_xiuzang_1.jpg', 'images/gallery/poster_xiuzang_3.jpg'],
      docs: [
        { href: fileUrl('docs/daozang_worldbuilding.pdf'), label: '四域设定集 · 191 页', kind: 'PDF' },
        { href: fileUrl('docs/xiuzang_script.pdf'), label: '预告片剧本 · 14 页', kind: 'PDF' },
        { href: fileUrl('docs/xiuzang_pv_storyboard.pdf'), label: '分镜原稿 · 30 页', kind: 'PDF' }
      ]
    },
    ai_yangyangtang: {
      world: '在清江流域的传说里，五姓共推的首领要带族人迁徙，盐水女神却能以虫群遮住天日。',
      setting: '取材于湖北长阳的廪君传说。五姓以掷剑、浮舟选出首领，巴务相两次胜出，从此被尊为廪君。他率族人沿江迁徙，到了盐阳，盐水女神想留他共居。他不肯留下，女神化虫，虫群遮蔽日光。天不亮，船就走不了。短片把传说中的阻拦改写成了两个人的诀别。',
      focus: '族人有了去路，廪君失去了谁？',
      idea: '早期《巴务相》讲一个人怎样成为首领。《盐阳叹》只用剑和舟留下这段来历，把时间给了他成为首领之后最难做的一次选择。族人等着天亮，他却知道，天亮意味着再也见不到她。',
      steps: [
        { at: 19, frame: 'images/film-notes/yangyangtang-19.jpg', title: '剑与舟先说清身份', text: '剑从光里显形，随后切到浪中的小舟。两件东西对应推举首领的两场考验。先让观众知道他是怎么当上首领的，再看女神挽留他，就明白这一船人也在等他做决定。' },
        { at: 45, frame: 'images/film-notes/yangyangtang-45.jpg', title: '把那一箭剪得很短', text: '蓝色水光转红，岩壁上闪过拉弓的剪影，随即又切回冷色水光里的人影。动作只占一瞬，歌声响起来时，观众已经在看一场告别。' },
        { at: 53, frame: 'images/film-notes/yangyangtang-53.jpg', title: '让歌声唱过结局', text: '蓝色光点从江面升起，散成一群蝶。画面已经不见人影，歌声还在。让蝶群慢慢飞远，给观众留一个问题。船能继续走了，廪君还会不会回头？' }
      ],
      after: '“叹”留在天亮以后。对族人来说，船终于可以继续往前走。对廪君来说，江上少了一个希望他留下来的人。',
      more: '从《巴务相》到《盐阳叹》',
      notes: [
        ['前期调研', '画布把长阳的廪君与盐水女神雕像、传说展牌和清江地貌放在一起。剑与船交代他怎样成为首领，盐阳这一段则把他的身份变成一道难题。', 'images/film-notes/yangyangtang-28.jpg', '清江传说中的舟与浪'],
        ['山歌交互初稿', '早期《巴务相》设想让观众喊号子、做划船动作，帮务相过滩，后来再看他的泪化成蝶。初稿让观众亲手推举英雄，短片用剑与舟压缩这段经历，把篇幅留给选择之后。'],
        ['改编的落点', '古籍写的是盐神化虫蔽日、身死而天明。把廪君的眼泪和蝶群连在一起，是脚本对失去爱人的想象。成片让这层意思落在弓影之后的歌声和蓝蝶上。', 'images/film-notes/yangyangtang-61.jpg', '歌声里的蓝蝶群']
      ],
      refs: [['湖北省文旅厅 · 廪君传说名录', 'https://wlt.hubei.gov.cn/bsfw/bmcxfw/fwzwhyc/dbxxm/dbxxmsj/201911/t20191121_1363880.shtml'], ['《后汉书》卷八十六 · 巴郡南郡蛮', 'https://www.hanyuguoxue.com/book/houhanshu/2-84']],
      images: ['assets/images/gen_ai_yangyangtang_1.jpg'],
      docs: []
    },
    ai_doubao: {
      world: '部落决斗是一场全网直播。记者掌握开场和暂停，连挑战者也能打进热线约战。',
      setting: '热梗里的角色各自组成部落，旗帜代表整个部落的脸面。奶龙频道把两边的冲突做成现场直播。记者豆包既要报道，又要主持对决。她的手机一响，连刚才打得不可开交的双方都得等她。',
      focus: '一场决斗，为什么得等记者接完电话？',
      idea: '选这组热梗，起点很直接，想借大家熟悉的角色吸引点击。可观众认出角色只需要一秒。我把记者放到冲突中间，让一个日常的接电话动作改变整场决斗的节奏。',
      steps: [
        { at: 12, frame: 'images/film-notes/doubao-12.jpg', title: '先把新闻播正经', text: '频道台标、滚动信息和现场连线都很像新闻。记者一本正经地介绍双方，镜头一转，列队等候的却是一群表情包式的角色。' },
        { at: 29, frame: 'images/film-notes/doubao-29.jpg', title: '让一张照片挑起争端', text: '把踩旗照插进两个人的对峙。观众一眼就懂火气从哪来，接下来的叫阵和大场面越当真，事情就越好笑。' },
        { at: 104, frame: 'images/film-notes/doubao-104.jpg', title: '让铃声赢一次', text: '动作和重拍一起停下。镜头从对手的脸切到来电，再回到两个人站着等记者讲完。多留这一会儿，观众才看出连决斗都要给电话让路。' }
      ],
      after: '开头，记者一本正经地说现场风有点大。结尾，她刚说要切回现场，自己就被掀飞了。开场那句轻描淡写的提醒，成了最后一个笑点。',
      more: '热梗怎样写进剧本',
      notes: [
        ['先给梗分配角色', '把熟悉的形象分成交战双方，给记者一份具体的工作。即便没见过原梗，也能看懂她急着把新闻播完。'],
        ['喜剧的停顿怎么留', '接电话时保留双方同框的镜头。只拍手机和记者，观众可能以为战斗还在画外继续。让人看见对手也在等，笑点才成立。']
      ],
      refs: [],
      images: [],
      docs: []
    },
    ai_yegou: {
      world: '这个江湖把一盒普通包装的奶奉为至宝。谁抢到它，谁就会被所有人追赶。',
      setting: '来自不同阵营的高手都在追逐一盒“野生狗奶”。包装一换手，刚才的追兵就可能变成被追的人。对别人来说，夺到它意味着赢。只有那个早早离场的少年知道，自己还有一个人要救。',
      focus: '等大家抢累了，才告诉观众他为什么非要赢',
      idea: '我想借热梗吸引人点开，再试一试，一个很荒唐的东西能不能撑起四分钟的故事。前面让观众跟着包装跑，等大家觉得少年只是个投机者，才给他一段和首领相处的回忆。',
      steps: [
        { at: 2, frame: 'images/film-notes/yegou-2.jpg', title: '先给宝物一个特写', text: '庄重的旁白配发光的包装，下一拍就有人伸手来抢。先让观众看清争的是一盒奶，才知道这场大战有多夸张。' },
        { at: 50, frame: 'images/film-notes/yegou-50.jpg', title: '换人时先看反应', text: '追逐突然切成一格格瞪大的眼睛，再亮出拿着奶的新对手。多人混战里，每次回到蓝白包装，观众都能重新找到该追的人。' },
        { at: 218, frame: 'images/film-notes/yegou-218.jpg', title: '把缘由留到回程', text: '少年脱身后，插入首领护住他、陪他吃东西的片段，再接他把奶送到病弱的首领面前。刚才还显得投机的举动，多了一层报恩的意思。' }
      ],
      after: '观众先笑所有人都把一盒奶当命，再发现至少有一个人真的等着它救命。等这层感情落下，结尾才又把玩笑接回来。',
      more: '多人动作戏的剪辑取舍',
      notes: [
        ['先让人跟得上', '在废墟、山崖和大殿之间换场，始终让包装的去向清楚。可以省掉一段追跑，不能省掉东西落到谁手里的那一下。'],
        ['为什么不先讲身世', '若开场就说首领病了，观众从第一秒就在替少年着急。把旧事压到后面，才有机会先把他当成一个耍滑头的人，再改一次判断。']
      ],
      refs: [],
      images: ['assets/images/gen_ai_yegou_1.jpg'],
      docs: []
    },
    ai_dasheng: {
      world: '巨兽以恐惧为食，灾害越大，它们越强。清障者用自己的寿命换取阻止它们的力量。',
      setting: '同一座城市里，普通人看到的是海啸、山火和倒塌的楼房，清障者能看见藏在灾害背后的巨兽。人越恐惧，怪物越强，下一次灾害就越猛烈。能打断这个循环的人，每次动用力量都要付出寿命。',
      focus: '同一场海啸，普通人和清障者看见了什么？',
      idea: '先让人看到一只眼睛能有多大，再看角色怎样把海啸收进掌心。力量的尺度来回改变，普通人眼中的天灾，才变成了一场有人能出手、也有人会付出代价的战斗。',
      steps: [
        { at: 5, frame: 'images/film-notes/dasheng-5.jpg', title: '让人小到几乎看不见', text: '先让竖瞳占满银幕，再露出眼睛前的几个人影。观众用人的身高一比，才知道刚才那片火光只是一只眼睛。' },
        { at: 25, frame: 'images/film-notes/dasheng-25.jpg', title: '把海啸缩进掌心', text: '从海上的巨浪切到掌心的水旋，再看角色迎上浪头。水的形态把两个景别连在一起，也交代了她能做什么。' },
        { at: 89, frame: 'images/film-notes/dasheng-89.jpg', title: '再把尺度拉远', text: '几个人的力量汇到同一点，看上去像是最后一击。镜头却继续拉远，直到从太空看见巨大的旋涡。胜负还没定，危险已经越过城市。' }
      ],
      after: '片名在中段就出现了。前半段让人看懂世界的规则，后半段让先前分散的人站到一起，片尾留下的是这支队伍还要面对什么。',
      more: '概念预告怎样介绍一支队伍',
      notes: [
        ['用动作分辨角色', '水旋、火光和电流先各自出现，再放进同一场战斗。等画面快起来，观众可以循着颜色和运动方向找回刚才的人。'],
        ['保留的悬念', '预告片交代了寿命要被消耗，却没有给每个角色补一段身世。有限的时间留给敌我关系和最后一次尺度变化。']
      ],
      refs: [],
      images: ['assets/images/dasheng_cover_1.jpg', 'assets/images/dasheng_cover_2.jpg', 'assets/images/gen_ai_dasheng_1.jpg'],
      docs: []
    },
    ai_cannes: {
      world: '这家影院每放一部电影，时间就倒退一年。江澜能重看过去，却未必能改变它。',
      setting: '车祸把江澜带进一座能倒转时间的影院。每看一部电影，他就回到一年前。放映厅外是电影节的红毯，银幕里却藏着一次次失约。现实中的病房不受影院支配，监护仪的滴声会穿进他的幻境。',
      focus: '时间可以倒退，错过的生日能重来吗？',
      idea: '同一个戛纳，江澜想到的是走上红毯，小雨想到的是和爸爸一起去海边。把父女放在台阶两端，江澜往哪边走，观众就能看出这一次他选了什么。',
      steps: [
        { at: 65, frame: 'images/film-notes/cannes-65.jpg', title: '先听爸爸答应', text: '车里刚许下看海的承诺，画面就回到上次生日。爸爸那次也答应了。话音刚落，他已经坐回电脑前，小雨独自吹灭了蜡烛。再切回车里，她正兴奋地跟小熊报喜。' },
        { at: 158, frame: 'images/film-notes/cannes-158.jpg', title: '让他往下走', text: '影节宫的台阶原本通向荣誉。现在女儿站在最下面。先看两端的距离，再看父女的脸，江澜朝她奔去时，选择已经说清了。' },
        { at: 190, frame: 'images/film-notes/cannes-190.jpg', title: '病床之后才给海', text: '女儿握住父亲的手，病房叠进海浪。夕阳下两人短暂并肩，父亲渐渐消散。海边留着的，还是车里陪小雨听承诺的那只熊。' }
      ],
      after: '小雨相信爸爸的那几秒最让人不安。观众已经看过她独自过生日，却只能看着她再相信一次。',
      more: '声音、道具与两条时间线',
      notes: [
        ['让现实先被听见', '约 2 分 25 秒，走廊里已经穿进规律的滴声，病房却要更晚才出现。等监护仪入画，之前的声音才有了出处。'],
        ['同一件道具，两种位置', '车里小熊坐在孩子身边，替她听好消息。结尾长大的女儿把它放在沙滩上，镜头没有跟她一起走。观众被留在了当年的约定旁边。']
      ],
      refs: [],
      images: ['images/gallery/poster_bear_2.jpg', 'images/gallery/poster_bear_3.jpg', 'images/gallery/poster_bear_5.jpg'],
      docs: []
    },
    itd_ironfire: {
      focus: '非遗视觉转译 / 实时粒子 / ffmpeg 成片自动化',
      idea: '将打铁花的火光、迸发与绽放转译为数字粒子，以交互视觉延续这一非遗主题的观看体验，并用脚本实现成片工程化构建。',
      steps: [
        { title: '概念与镜头', text: '概念卡确定黑金视觉基调，分镜脚本编排镜头、时长与声音。' },
        { title: '交互与视觉', text: '使用 TouchDesigner 制作粒子视觉，工程清单包含图像粒子跟随、湍流与沉浸式空间。' },
        { title: '成片自动化工具', text: '编写 PowerShell + ffmpeg 构建脚本与批量字卡脚本，自动完成分段剪接、字卡叠加与硬件编码。' }
      ],
      images: ['images/process/concept_card.jpg', 'images/process/storyboard_1.jpg', 'images/gallery/board_ironfire.jpg'],
      docs: [
        { href: fileUrl('docs/ironfire_storyboard.pdf'), label: '分镜脚本', kind: 'PDF' },
        { href: fileUrl('docs/ironfire_ai_tools.pdf'), label: 'AI 工具使用说明', kind: 'PDF' },
        { href: fileUrl('docs/code/build_v18.ps1'), label: '成片构建脚本', kind: '源码', download: true },
        { href: fileUrl('docs/code/gen_cards.ps1'), label: '批量字卡脚本', kind: '源码', download: true }
      ]
    },
    itd_yixiu: {
      focus: '非遗纹样 / 手势识别 / 粒子视觉',
      idea: '以壮锦与绣球为主题，将蛙纹、花卉、祥云组织为可汇聚、解构与重组的粒子视觉。',
      steps: [
        { title: '文化元素', text: '围绕壮锦、绣球与传统纹样建立视觉主题，保留图案的识别特征。' },
        { title: '交互表达', text: '通过 TouchDesigner 与手势识别，将观众动作与纹样变化连接起来。' },
        { title: '成果呈现', text: '以作品视频与竞赛展板呈现方案，获米兰设计周国家级三等奖。' }
      ],
      images: ['images/gallery/board_yixiu.jpg'],
      docs: []
    },
    itd_shange: {
      focus: 'Processing / 音画互动 / 声光表达',
      idea: '以声音与视觉的实时关联为创作方向，将「山歌」延展为空间中的声光回应。',
      steps: [
        { title: '主题', text: '围绕山歌与回响构思声音、灯光和视觉之间的关系。' },
        { title: '实现', text: '以 Processing 音画互动为技术基础，相关核心源码可供阅读。' },
        { title: '成果', text: '获中国好创意大赛学术组国家级二等奖。' }
      ],
      images: [],
      docs: []
    },
    itd_honghua: {
      focus: 'TouchDesigner 互动地图 / 恩施文旅计时赛 / 国家级三等奖',
      idea: '围绕恩施红花峰林景区十六个核心景点，构建可交互游览的数字文旅地图，并结合《红仓》《江仓》文旅 IP 延展视觉体验。',
      steps: [
        { title: '文旅调研与景点梳理', text: '提炼红花峰林与清江地域文化符号，将十六处景点组织为清晰的空间游览动线。' },
        { title: 'TD 互动地图实现', text: '在计时赛周期内使用 TouchDesigner 完成地图交互逻辑与视觉反馈，兼顾导览清晰度与趣味性。' },
        { title: '展板呈现与获奖成果', text: '配合恩施文旅展板与角色 IP 视觉完成汇报展示，获中国好创意大赛国家级三等奖。' }
      ],
      images: [
        'images/gallery/board_enshi.jpg',
        'images/gallery/board_hongcang_v2.jpg',
        'images/gallery/ip_jiangcang_v2.jpg'
      ],
      docs: []
    },
    itd_xinmai: {
      focus: '心率传感 + MediaPipe / 情绪可视化 / 实时流体粒子',
      idea: '将不可见的生理心率与面部微表情转译为实时流动的花影粒子，让观众的情绪波动在空间中具象可见。',
      steps: [
        { title: '多模态数据采集', text: '接入心率传感器与 MediaPipe 面部微表情识别，提取可驱动视觉变化的实时情绪参数。' },
        { title: '流体粒子视觉映射', text: '在 TouchDesigner 中建立参数到粒子形态、流速与色彩的映射关系，呈现「心脉生花」的视觉隐喻。' },
        { title: '小组协同与联调展示', text: '作为第九组组长统筹方案与实时联调，完成交互装置设计课程的现场体验演示。' }
      ],
      images: [
        'assets/images/xinmai_board_1.jpg',
        'assets/images/xinmai_board_2.jpg',
        'assets/images/xinmai_board_3.jpg',
        'images/gallery/course-selected/xinmai-installation.jpg'
      ],
      docs: [
        { href: fileUrl('docs/xinmai_design.pdf'), label: '多感官情绪互动装置设计', kind: 'PDF' },
        { href: fileUrl('docs/xinmai_tech.pdf'), label: '交互装置技术方案', kind: 'PDF' },
        { href: fileUrl('docs/xinmai_aesthetic.pdf'), label: '交互美学与情感共生方案', kind: 'PDF' }
      ]
    },
    film_wusheng: {
      focus: 'After Effects 动态视觉 / 情绪物质化 / 实验影像',
      idea: '把难以宣泄的压抑情绪转译为粘稠液体、机械与生物组织碰撞及闪烁噪点，建立克制而具压迫感的实验视觉系统。',
      steps: [
        { title: '情绪意象转译', text: '从材质质感与运动阻尼出发，确立暗调实验影像的视觉母题与节奏推进。' },
        { title: 'AE 动态图形合成', text: '独立完成 After Effects 材质合成、噪点闪烁与镜头转场，突出声音与画面的张力。' },
        { title: '成片与展板收束', text: '同步输出动态成片与结课展示展板，完整呈现实验影像的视觉概念。' }
      ],
      images: ['images/gallery/board_wusheng.jpg'],
      docs: []
    },
    film_silu: {
      focus: 'AI 生成 × 实拍混剪 / 丝绸之路主题 / 跨时空叙事',
      idea: '结合 AI 生成画面与实拍素材，串联沙漠公路、森林、雪地、戈壁与城市高架，跨越古今呈现丝绸之路的延续与变迁。海报为 AI 视觉延展（练习），非原画/实拍。',
      steps: [
        { title: '主题结构与场景串联', text: '按地理与时间双线索组织地貌切换，建立从古丝路到现代交通的视觉呼应。' },
        { title: 'AI 与实拍风格融合', text: '统一 AI 生成镜头与实拍镜头的色彩影调与运动速度，减少跨媒介拼接割裂感。' },
        { title: '节奏剪辑与音乐合成', text: '独立完成全片剪辑合成与调色，作为影视创作课程结课作品呈现。' }
      ],
      images: [
        'assets/images/gen_film_silu_1_v2.jpg'
      ],
      docs: []
    },
    film_hucheng: {
      focus: '雨景实拍实验 / 水墨影调调色 / 城市与自然',
      idea: '刻意等待雨天前往东湖实地拍摄，以栈桥、荷叶与古亭在雨雾中的朦胧层次，探索城市空间与东方水墨意境的契合。',
      steps: [
        { title: '气候等待与实地采风', text: '选择雨雾天气进行实拍，捕捉水面涟漪、雨幕反光与建筑剪影的自然肌理。' },
        { title: '剪辑节奏与水墨调色', text: '与焦星宇合作完成镜头筛选、舒缓节奏剪辑与低饱和水墨风调色。' },
        { title: '影像与海报延展', text: '同步完成《湖城烟雨》主题海报设计，统一短片与平面视觉气质。' }
      ],
      images: ['images/gallery/poster_hucheng_1.jpg'],
      docs: []
    },
    film_qiehuang: {
      focus: '暖调创意短片 / 剧本到成片 / 海报与展板全套',
      idea: '以主角小吴从超市选购「茄皇」到宿舍煮食的日常线性叙事，借暖色调光影把对家的思念藏进一碗泡面里。',
      steps: [
        { title: '剧本与视听策划', text: '独立撰写《茄皇》短片剧本，规划超市到宿舍的场景过渡与情感升温节点。' },
        { title: '实拍与暖调剪辑', text: '突出食物热气、近景细节与暖色灯光，强化治愈日常的观看体验。' },
        { title: '平面物料完整延展', text: '同步产出结课海报与展示展板，并保留完整剧本文档可供查阅。' }
      ],
      images: [
        'images/gallery/poster_qiehuang.jpg',
        'images/gallery/board_qiehuang.jpg'
      ],
      docs: [
        { href: fileUrl('docs/qiehuang_script.pdf'), label: '《茄皇》完整剧本', kind: 'PDF' }
      ]
    },
    film_zaoba: {
      focus: '校园题材短片 / 暗调手持镜头 / 视听语言训练',
      idea: '以暗调光影与手持跟拍记录「早八」前后的宿舍深夜，把大学生起床的挣扎拍成一场充满张力的小型战役。',
      steps: [
        { title: '校园剧本创作', text: '围绕宿舍夜戏与清晨闹钟冲突撰写短片剧本，构建贴近真实生活的戏剧张力。' },
        { title: '暗调光影与手持拍摄', text: '运用明暗对比与贴身手持运镜放大紧迫感，强化视听语言的情绪调度。' },
        { title: '剪辑成片与剧本归档', text: '独立完成剪辑与声效设计，完整保留短片成片与原剧本 PDF。' }
      ],
      images: [],
      docs: [
        { href: fileUrl('docs/zaoba_script.pdf'), label: '《这个早八不太好上》剧本', kind: 'PDF' }
      ]
    }
  };

  /* ==================== 工具函数 ==================== */
  function byId(id) { return document.getElementById(id); }
  function findWorkIndex(id) {
    for (var i = 0; i < WORKS.length; i++) {
      if (WORKS[i].id === id) { return i; }
    }
    return -1;
  }
  function findWork(id) {
    var idx = findWorkIndex(id);
    return idx >= 0 ? WORKS[idx] : null;
  }

  /* ==================== 渲染：方向入口卡片 ==================== */
  function renderDirections() {
    var grid = byId('directionsGrid');
    if (!grid) { return; }
    var counts = {};
    WORKS.forEach(function (w) { counts[w.dir] = (counts[w.dir] || 0) + 1; });
    counts.gallery = GALLERY.reduce(function (n, g) { return n + g.items.length; }, 0);
    counts.process = PROCESS_GALLERY.reduce(function (n, g) { return n + g.items.length; }, 0);
    if (byId('aiCount')) { byId('aiCount').textContent = counts.ai || 0; }
    if (byId('videoCount')) { byId('videoCount').textContent = WORKS.length; }
    if (byId('photoCount')) { byId('photoCount').textContent = counts.gallery + counts.process; }
    if (byId('writingCount')) { byId('writingCount').textContent = WRITING_DOCS.length; }

    grid.innerHTML = DIRECTIONS.map(function (d) {
      var chipText = d.id === 'process' ? ('过程图 ' + counts.process + ' 张') :
        (d.id === 'gallery' ? ('4 类 · ' + counts.gallery + ' 件') :
          (d.countLabel || ('作品 ' + (counts[d.id] || 0) + ' 件')));
      return '' +
        '<a class="dir-card reveal" href="#' + d.id + '">' +
          '<div class="dir-num">' + d.num + '</div>' +
          '<div class="dir-en">' + d.en + '</div>' +
          '<p class="dir-name">' + d.name + '</p>' +
          '<p class="dir-tagline">' + d.tagline + '</p>' +
          '<div class="dir-count">' +
            '<span class="count-chip">' + chipText + '</span>' +
            '<span class="dir-arrow">→</span>' +
          '</div>' +
        '</a>';
    }).join('');
  }

  /* ==================== 渲染：作品卡片网格 ==================== */
  function renderWorks() {
    DIRECTIONS.forEach(function (d) {
      var grid = byId('grid-' + d.id);
      var list = WORKS.filter(function (w) { return w.dir === d.id; });
      if (!grid || !list.length) { return; }

      grid.innerHTML = list.map(function (w) {
        var noteObj = PROJECT_NOTES[w.id];
        var hasCase = !!noteObj;
        var hasRichAssets = !!(noteObj && ((noteObj.images && noteObj.images.length) || (noteObj.docs && noteObj.docs.length)));
        return '' +
          '<article class="work-card reveal" role="button" tabindex="0"' +
            ' id="work-' + w.id + '" data-id="' + w.id + '"' +
            (w.videoFile ? ' data-video="' + w.videoFile + '"' : '') +
            ' aria-label="播放 ' + w.title + (w.dir === 'ai' ? '，' + w.tags[0] + '，' + w.desc : '') + '">' +
            '<div class="cover">' +
              '<img class="work-poster" src="' + imgUrl(w.poster || ('images/posters/' + w.id + '.jpg')) + '"' +
                ' alt="' + w.title + ' 封面" width="640" height="360" loading="lazy" decoding="async">' +
              '<div class="cover-overlay">' +
                '<div class="play-wrap">' +
                  '<span class="play-btn"><span class="play-tri"></span></span>' +
                  '<span class="play-hint">' + (hasCase ? '播放 · 看拆解' : '播放') + '</span>' +
                '</div>' +
              '</div>' +
              (hasRichAssets ? '<span class="case-badge">含拆解与材料</span>' : (hasCase ? '<span class="case-badge case-badge-lite">含案例拆解</span>' : '')) +
              '<span class="year-chip">' + (w.dir === 'ai' ? w.duration : w.year) + '</span>' +
            '</div>' +
            '<div class="work-body">' +
              '<h3 class="work-title">' + w.title + '</h3>' +
              '<ul class="tags">' +
                w.tags.map(function (t) { return '<li>' + t + '</li>'; }).join('') +
              '</ul>' +
              (w.dir === 'ai' ? '<div class="film-summary"><p><b>一句话故事</b>' + w.desc + '</p><p><b>世界观</b>' + PROJECT_NOTES[w.id].world + '</p></div>' :
                '<p class="work-desc">' + w.desc + '</p>') +
              (w.highlight ? '<p class="work-award">' + w.highlight + '</p>' : '') +
              (w.credit ? '<p class="work-credit">' + w.credit + '</p>' : '') +
            '</div>' +
          '</article>';
      }).join('');
    });
  }

  /* ==================== 渲染：平面 IP 与视觉设计（无障碍 Tab + 深链接 + 导语） ==================== */
  function renderGallery() {
    var wrap = byId('galleryWrap');
    if (!wrap) { return; }
    var idx0 = 0;

    var tabsHtml = '<div class="gallery-tabs reveal" role="tablist" aria-label="视觉设计分类" data-tablist-scope="gallery">' +
      GALLERY.map(function (g, gi) {
        var tabId = 'tab-gallery-' + g.slug;
        var panelId = 'panel-gallery-' + g.slug;
        return '<button class="gallery-tab' + (gi === 0 ? ' active' : '') + '" type="button" role="tab"' +
          ' id="' + tabId + '" aria-controls="' + panelId + '"' +
          ' aria-selected="' + (gi === 0 ? 'true' : 'false') + '" tabindex="' + (gi === 0 ? '0' : '-1') + '"' +
          ' data-tab-scope="gallery" data-tab-idx="' + gi + '" data-tab-slug="' + g.slug + '">' +
          g.group + '<span>' + g.items.length + '</span></button>';
      }).join('') +
    '</div>';

    var panelsHtml = GALLERY.map(function (g, gi) {
      var base = idx0;
      idx0 += g.items.length;
      var tabId = 'tab-gallery-' + g.slug;
      var panelId = 'panel-gallery-' + g.slug;
      var wAttr = g.portrait ? 'width="360" height="480"' : 'width="480" height="360"';
      return '' +
        '<div class="gallery-group tab-panel reveal' + (gi === 0 ? ' active' : '') + '"' +
          ' id="' + panelId + '" role="tabpanel" aria-labelledby="' + tabId + '"' +
          ' data-panel-scope="gallery" data-panel-idx="' + gi + '" data-panel-slug="' + g.slug + '">' +
          '<div class="gallery-group-head">' +
            '<span class="g-group-name">' + g.group + '</span>' +
            '<span class="g-group-en">' + g.en + '</span>' +
            '<span class="g-group-count">' + g.items.length + ' 件 · 点击查看大图</span>' +
          '</div>' +
          (g.intro ? '<p class="g-group-intro">' + g.intro + '</p>' : '') +
          '<div class="gallery-grid" id="grid-gallery-' + g.slug + '">' +
            g.items.map(function (it, i) {
              return '' +
                '<figure class="gallery-item' + (g.portrait ? ' g-portrait' : '') + (it.href ? ' is-link' : '') + '"' +
                  ' role="button" tabindex="0" data-index="' + (base + i) + '"' +
                  (it.href ? ' data-href="' + it.href + '"' : '') +
                  ' aria-label="查看 ' + it.title + '">' +
                  '<div class="g-thumb">' +
                    '<img src="' + imgUrl(it.src) + '" alt="' + it.title + ' · ' + g.group + '" ' + wAttr + ' loading="' + (it.src.endsWith('-v4-mobile.jpg') ? 'eager' : 'lazy') + '" decoding="async">' +
                    '<span class="g-zoom" aria-hidden="true">' + (it.href ? '↗' : '＋') + '</span>' +
                  '</div>' +
                  '<figcaption>' +
                    '<span class="g-title">' + it.title + '</span>' +
                    '<span class="g-desc">' + it.desc + '</span>' +
                  '</figcaption>' +
                '</figure>';
            }).join('') +
          '</div>' +
          (g.items.length > 8 ? '<div class="gallery-expand-wrap gallery-more"><button class="gallery-expand" type="button" data-total="' + g.items.length + '" aria-expanded="false" aria-controls="grid-gallery-' + g.slug + '"><span class="gallery-more-label">查看更多作品</span><span class="gallery-more-count">另 ' + (g.items.length - 8) + ' 件</span><span class="gallery-more-chevron" aria-hidden="true"></span></button></div>' : '') +
        '</div>';
    }).join('');

    wrap.innerHTML = tabsHtml + panelsHtml;
  }

  /* ==================== 渲染：hero 精选作品快捷入口（首屏高优先级加载） ==================== */
  function renderFeatured() {
    var grid = byId('featuredGrid');
    if (!grid) { return; }
    grid.innerHTML = FEATURED.map(function (f) {
      var work = findWork(f.href.replace('#work-', ''));
      if (!work) { return ''; }
      return '' +
        '<a class="featured-card reveal visible" href="' + f.href + '" data-open-work="' + work.id + '">' +
          '<div class="featured-cover"><img src="' + imgUrl(work.poster || ('images/posters/' + work.id + '.jpg')) + '" alt="' + f.title + ' 作品画面" width="480" height="270" decoding="async" fetchpriority="high">' +
          '<span class="featured-play" aria-hidden="true">▶</span></div>' +
          '<div class="featured-body">' +
          '<p class="featured-title">' + f.title + '</p>' +
          '<p class="featured-sub">' + f.sub + '</p>' +
          '<p class="featured-award">' + f.award + '</p>' +
          '<span class="featured-open">观看成片与案例拆解 ↗</span></div>' +
        '</a>';
    }).join('');
  }

  /* ==================== 渲染：伍 · 创作过程（无障碍 Tab + 项目聚类 + 导语） ==================== */
  function renderProcess() {
    var wrap = byId('processWrap');
    if (!wrap) { return; }

    var stepsHtml =
      '<ol class="process-steps reveal">' +
        PROCESS_STEPS.map(function (s) {
          return '<li class="step"><span class="step-num">' + s.num + '</span>' +
            '<h4 class="step-name">' + s.name + '</h4>' +
            '<p class="step-desc">' + s.desc + '</p></li>';
        }).join('') +
      '</ol>';

    var tabsHtml = '<div class="gallery-tabs reveal" role="tablist" aria-label="创作过程分类" data-tablist-scope="process">' +
      PROCESS_GALLERY.map(function (g, gi) {
        var tabId = 'tab-process-' + g.slug;
        var panelId = 'panel-process-' + g.slug;
        return '<button class="gallery-tab' + (gi === 0 ? ' active' : '') + '" type="button" role="tab"' +
          ' id="' + tabId + '" aria-controls="' + panelId + '"' +
          ' aria-selected="' + (gi === 0 ? 'true' : 'false') + '" tabindex="' + (gi === 0 ? '0' : '-1') + '"' +
          ' data-tab-scope="process" data-tab-idx="' + gi + '" data-tab-slug="' + g.slug + '">' +
          g.group + '<span>' + g.items.length + '</span></button>';
      }).join('') +
    '</div>';

    var base = GALLERY.reduce(function (n, g) { return n + g.items.length; }, 0);
    var galleryHtml = PROCESS_GALLERY.map(function (g, gi) {
      var b = base;
      base += g.items.length;
      var tabId = 'tab-process-' + g.slug;
      var panelId = 'panel-process-' + g.slug;
      var wAttr = g.portrait ? 'width="360" height="480"' : 'width="480" height="360"';
      return '' +
        '<div class="gallery-group tab-panel reveal' + (gi === 0 ? ' active' : '') + '"' +
          ' id="' + panelId + '" role="tabpanel" aria-labelledby="' + tabId + '"' +
          ' data-panel-scope="process" data-panel-idx="' + gi + '" data-panel-slug="' + g.slug + '">' +
          '<div class="gallery-group-head">' +
            '<span class="g-group-name">' + g.group + '</span>' +
            '<span class="g-group-en">' + g.en + '</span>' +
            '<span class="g-group-count">' + g.items.length + ' 件 · 点击查看大图</span>' +
          '</div>' +
          (g.intro ? '<p class="g-group-intro">' + g.intro + '</p>' : '') +
          '<div class="gallery-grid">' +
            g.items.map(function (it, i) {
              return '' +
                '<figure class="gallery-item' + (g.portrait ? ' g-portrait' : '') + '"' +
                  ' role="button" tabindex="0" data-index="' + (b + i) + '"' +
                  ' aria-label="查看 ' + it.title + '">' +
                  '<div class="g-thumb">' +
                    '<img src="' + imgUrl(it.src) + '" alt="' + it.title + ' · ' + g.group + '" ' + wAttr + ' loading="lazy" decoding="async">' +
                    '<span class="g-zoom" aria-hidden="true">＋</span>' +
                  '</div>' +
                  '<figcaption>' +
                    '<span class="g-title">' + it.title + '</span>' +
                    '<span class="g-desc">' + it.desc + '</span>' +
                  '</figcaption>' +
                '</figure>';
            }).join('') +
          '</div>' +
          (g.items.length > 8 ? '<div class="gallery-expand-wrap"><button class="gallery-expand" type="button" data-total="' + g.items.length + '">展开全部 ' + g.items.length + ' 件 ＋</button></div>' : '') +
        '</div>';
    }).join('');

    var quotesHtml =
      '<div class="process-block reveal">' +
        '<div class="process-block-head">' +
          '<span class="pb-name">创作笔记与工程化拆解</span>' +
          '<span class="pb-en">WRITING EXCERPTS</span>' +
        '</div>' +
        '<div class="quote-grid">' +
          PROCESS_QUOTES.map(function (q) {
            return '<blockquote class="quote-card">' +
              '<span class="quote-mark" aria-hidden="true">“</span>' +
              '<p class="quote-text">' + q.text + '</p>' +
              '<p class="quote-foot">' + q.foot + '</p>' +
              '<cite class="quote-src">' + q.title + ' · ' + q.src + '</cite>' +
            '</blockquote>';
          }).join('') +
        '</div>' +
      '</div>';

    var docsHtml =
      '<div class="process-block reveal">' +
        '<div class="process-block-head">' +
          '<span class="pb-name">过程文档</span>' +
          '<span class="pb-en">PROCESS DOCUMENTS</span>' +
        '</div>' +
        '<div class="docs-grid">' + renderDocCards(PROCESS_DOCS) + '</div>' +
      '</div>';

    var projectHtml = '<div class="process-projects reveal">' + ['ai_xiuzhang', 'ai_cannes', 'ai_yangyangtang', 'itd_ironfire'].map(function (id) {
      var work = findWork(id);
      if (!work || !PROJECT_NOTES[id]) { return ''; }
      return '<button class="process-project" type="button" data-open-work="' + id + '">' +
        '<span class="process-project-label">深度案例拆解</span><strong>' + work.title + '</strong>' +
        '<span>' + PROJECT_NOTES[id].focus + '</span><span class="process-project-open">查看成片与工作流材料 ↗</span></button>';
    }).join('') + '</div>';

    wrap.innerHTML = projectHtml + stepsHtml + tabsHtml + galleryHtml + quotesHtml + docsHtml;
  }

  function renderDocCards(docs) {
    return docs.map(function (d) {
      return '' +
        '<a class="doc-card" href="' + viewerHref(d.href) + '" target="_blank" rel="noopener">' +
          '<div class="doc-top">' +
            '<span class="doc-tag">' + d.tag + '</span>' +
            '<span class="doc-arrow" aria-hidden="true">↗</span>' +
          '</div>' +
          '<h3 class="doc-title">' + d.title + '</h3>' +
          '<p class="doc-desc">' + d.desc + '</p>' +
          '<p class="doc-foot"><span class="doc-foot-info">' + d.foot + (d.meta ? '<span class="doc-meta">' + d.meta + '</span>' : '') + '</span><span class="doc-open">查看 PDF ↗</span></p>' +
        '</a>';
    }).join('');
  }

  /* ==================== 渲染：陆 · 文字与策划 ==================== */
  function renderWriting() {
    var wrap = byId('writingWrap');
    if (!wrap) { return; }
    wrap.innerHTML =
      '<div class="docs-grid reveal">' + renderDocCards(WRITING_DOCS) + '</div>';
  }

  /* ==================== 渲染：柒 · 技术代码 ==================== */
  function renderCode() {
    var wrap = byId('codeWrap');
    if (!wrap) { return; }

    var codeHtml = CODES.map(function (c) {
      return '' +
        '<article class="code-card">' +
          '<div class="doc-top">' +
            '<span class="doc-tag code-lang">' + c.lang + '</span>' +
            '<span class="doc-arrow" aria-hidden="true">·</span>' +
          '</div>' +
          '<p class="code-file">' + c.name + '</p>' +
          '<h3 class="doc-title">' + c.title + '</h3>' +
          '<p class="doc-desc">' + c.desc + '</p>' +
          '<p class="doc-foot"><span class="doc-open">仅展示项目说明</span></p>' +
        '</article>';
    }).join('');

    var tdHtml = TD_PROJECTS.map(function (t) {
      var groupsHtml = t.groups.length ? (
        '<ul class="td-list">' +
          t.groups.map(function (g) {
            return '<li><b>' + g.name + '</b><span>' + g.items.join('　·　') + '</span></li>';
          }).join('') +
        '</ul>'
      ) : '';
      return '' +
        '<article class="td-card">' +
          '<div class="doc-top">' +
            '<span class="doc-tag td-tag">TouchDesigner</span>' +
            '<span class="td-note">' + t.note + '</span>' +
          '</div>' +
          '<h3 class="doc-title">' + t.title + '</h3>' +
          '<p class="td-path">' + t.path + '</p>' +
          groupsHtml +
        '</article>';
    }).join('');

    wrap.innerHTML =
      '<div class="process-block">' +
        '<div class="process-block-head">' +
          '<span class="pb-name">自动化脚本 · 项目说明</span>' +
          '<span class="pb-en">SOURCE CODE &amp; SCRIPTS</span>' +
        '</div>' +
        '<div class="code-grid reveal">' + codeHtml + '</div>' +
      '</div>' +
      '<div class="process-block reveal">' +
        '<div class="process-block-head">' +
          '<span class="pb-name">TD 工程清单 · 文本说明</span>' +
          '<span class="pb-en">TOUCHDESIGNER PROJECTS</span>' +
        '</div>' +
        '<div class="td-wrap">' + tdHtml + '</div>' +
      '</div>';
  }

  /* ==================== Tab 切换（无障碍 + 键盘 ←/→ + Hash 深链接 + 移动端居中） ==================== */
  function activateTab(scope, slugOrIdx, opts) {
    opts = opts || {};
    var tabs = document.querySelectorAll('.gallery-tab[data-tab-scope="' + scope + '"]');
    var panels = document.querySelectorAll('.tab-panel[data-panel-scope="' + scope + '"]');
    if (!tabs.length) { return false; }

    var targetBtn = null;
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('data-tab-slug') === String(slugOrIdx) ||
          tabs[i].getAttribute('data-tab-idx') === String(slugOrIdx)) {
        targetBtn = tabs[i];
        break;
      }
    }
    if (!targetBtn) { return false; }

    var idx = targetBtn.getAttribute('data-tab-idx');
    var slug = targetBtn.getAttribute('data-tab-slug');

    for (var t = 0; t < tabs.length; t++) {
      var isCur = tabs[t].getAttribute('data-tab-idx') === idx;
      tabs[t].classList.toggle('active', isCur);
      tabs[t].setAttribute('aria-selected', isCur ? 'true' : 'false');
      tabs[t].setAttribute('tabindex', isCur ? '0' : '-1');
    }
    for (var p = 0; p < panels.length; p++) {
      var match = panels[p].getAttribute('data-panel-idx') === idx;
      panels[p].classList.toggle('active', match);
      if (match) { panels[p].classList.add('visible', 'force-visible'); }
    }

    if (opts.scrollTab && targetBtn.scrollIntoView) {
      try { targetBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (err) {}
    }
    if (opts.focusTab) { targetBtn.focus(); }
    if (opts.updateHash && slug && window.history && window.history.replaceState) {
      try { window.history.replaceState(null, '', '#' + scope + '-' + slug); } catch (err) {}
    }
    if (opts.scrollSection) {
      var sec = byId(scope);
      if (sec) {
        revealSectionById(scope);
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    return true;
  }

  function applyHashTab(scrollToSection) {
    var h = (location.hash || '').replace(/^#/, '');
    var m = h.match(/^(gallery|process)-([a-z0-9_-]+)$/i);
    if (!m) { return false; }
    return activateTab(m[1], m[2], { scrollTab: true, scrollSection: !!scrollToSection });
  }

  function initGalleryTabs() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.gallery-tab') : null;
      if (!btn) { return; }
      activateTab(btn.getAttribute('data-tab-scope'), btn.getAttribute('data-tab-slug'), {
        scrollTab: true,
        updateHash: true
      });
    });

    /* 键盘 ← / → / Home / End 切换 Tab */
    document.addEventListener('keydown', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.gallery-tab') : null;
      if (!btn) { return; }
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) === -1) { return; }
      e.preventDefault();
      var scope = btn.getAttribute('data-tab-scope');
      var tabs = Array.prototype.slice.call(document.querySelectorAll('.gallery-tab[data-tab-scope="' + scope + '"]'));
      var cur = tabs.indexOf(btn);
      if (cur < 0) { return; }
      var next = cur;
      if (e.key === 'ArrowRight') { next = (cur + 1) % tabs.length; }
      else if (e.key === 'ArrowLeft') { next = (cur - 1 + tabs.length) % tabs.length; }
      else if (e.key === 'Home') { next = 0; }
      else if (e.key === 'End') { next = tabs.length - 1; }
      activateTab(scope, tabs[next].getAttribute('data-tab-slug'), {
        scrollTab: true,
        focusTab: true,
        updateHash: true
      });
    });

    /* 拦截站内 #gallery-xxx / #process-xxx 快捷链接 */
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#gallery-"], a[href^="#process-"]') : null;
      if (!a) { return; }
      var h = a.getAttribute('href').slice(1);
      var m = h.match(/^(gallery|process)-([a-z0-9_-]+)$/i);
      if (!m) { return; }
      e.preventDefault();
      activateTab(m[1], m[2], { scrollTab: true, updateHash: true, scrollSection: true });
    });

    window.addEventListener('hashchange', function () { applyHashTab(true); });
    applyHashTab(true);
  }

  function initGalleryExpand() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.gallery-expand') : null;
      if (!btn) { return; }
      var group = btn.closest('.gallery-group');
      if (!group) { return; }
      var expanded = group.classList.toggle('expanded');
      var total = btn.getAttribute('data-total') || '';
      var label = btn.querySelector('.gallery-more-label');
      if (label) {
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        label.textContent = expanded ? '收起作品' : '查看更多作品';
        if (!expanded && btn.getBoundingClientRect().top < 90) group.scrollIntoView({ block: 'start' });
        return;
      }
      btn.textContent = expanded ? '收起 －' : ('展开全部 ' + total + ' 件 ＋');
      if (!expanded) {
        group.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  function initCopyButtons() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-copy-text]') : null;
      if (!btn) { return; }
      var text = btn.getAttribute('data-copy-text') || '';
      function done() {
        var old = btn.textContent;
        btn.textContent = '已复制 ✓';
        btn.classList.add('copied');
        setTimeout(function () { btn.textContent = old; btn.classList.remove('copied'); }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }


  /* ==================== 关于我：点击复制电话/邮箱/微信 ==================== */
  function initCopyableMeta() {
    document.addEventListener('click', function (e) {
      var dd = e.target && e.target.closest ? e.target.closest('[data-copyable]') : null;
      if (!dd) { return; }
      var text = (dd.textContent || '').trim();
      if (!text) { return; }
      var old = dd.getAttribute('data-original') || dd.innerHTML;
      dd.setAttribute('data-original', old);
      function done() {
        dd.classList.add('copied');
        dd.innerHTML = '<span class="copied-tip">已复制 ✓</span>';
        setTimeout(function () { dd.innerHTML = old; dd.classList.remove('copied'); }, 1500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }

  /* ==================== 图片灯箱查看器（画廊 + 创作过程共用） ==================== */
  var lightbox = byId('lightbox');
  var lightboxBackdrop = byId('lightboxBackdrop');
  var lightboxCloseBtn = byId('lightboxClose');
  var lightboxPrevBtn = byId('lightboxPrev');
  var lightboxNextBtn = byId('lightboxNext');
  var lightboxStage = byId('lightboxStage');
  var lightboxImg = byId('lightboxImg');
  var lightboxTitle = byId('lightboxTitle');
  var lightboxDesc = byId('lightboxDesc');
  var lightboxCount = byId('lightboxCount');

  var photoFlat = [];
  GALLERY.forEach(function (g) {
    g.items.forEach(function (it) { photoFlat.push({ group: g.group, item: it }); });
  });
  PROCESS_GALLERY.forEach(function (g) {
    g.items.forEach(function (it) { photoFlat.push({ group: g.group, item: it }); });
  });

  /* 案例拆解专用附图（含 AI 视觉延展海报）注册进灯箱索引，不新建画廊分组、不影响 73 张图集计数 */
  var CASE_IMAGE_META = {
    'assets/images/gen_ai_yangyangtang_1.jpg': { title: '《盐阳叹》视觉延展海报（AI 视觉延展）', desc: '海报为 AI 视觉延展（练习），非原画/实拍 · 东方水墨流体主视觉' },
    'assets/images/gen_film_silu_1_v2.jpg': { title: '《丝路新篇》视觉延展海报（AI 视觉延展）', desc: '海报为 AI 视觉延展（练习），非原画/实拍 · 跨时空三段切片' },
    'assets/images/gen_ai_yegou_1.jpg': { title: '《野生狗奶》视觉延展海报（AI 视觉延展）', desc: '海报为 AI 视觉延展（练习），非原画/实拍 · 废墟群像喜剧' },
    'assets/images/gen_ai_dasheng_1.jpg': { title: '《灾厄战线》概念横幅（AI 视觉延展）', desc: '横幅海报为 AI 视觉延展（练习），非原画/实拍 · 16:9 宽银幕概念' }
  };
  Object.keys(PROJECT_NOTES).forEach(function (wid) {
    var note = PROJECT_NOTES[wid];
    var work = findWork(wid);
    if (!note || !note.images || !note.images.length) { return; }
    note.images.forEach(function (src, idx) {
      var exists = false;
      for (var i = 0; i < photoFlat.length; i++) {
        if (photoFlat[i].item.src === src) { exists = true; break; }
      }
      if (!exists) {
        var meta = CASE_IMAGE_META[src] || {
          title: (work ? work.title : wid) + ' · 配套视觉 ' + (idx + 1),
          desc: work ? work.title + ' 案例拆解配套视觉材料' : '案例拆解配套视觉材料'
        };
        photoFlat.push({ group: CASE_IMAGE_META[src] ? 'AI 视觉延展' : '案例配套材料', item: { src: src, title: meta.title, desc: meta.desc } });
      }
    });
  });

  var lbIndex = 0;
  var lbLastFocus = null;

  function showLightboxItem() {
    var entry = photoFlat[lbIndex];
    if (!entry) { return; }
    lightboxImg.dataset.fallbackDone = '';
    lightboxImg.src = imgUrl(entry.item.src, 1440);
    lightboxImg.alt = entry.item.title + ' · ' + entry.group;
    lightboxTitle.textContent = entry.item.title;
    lightboxDesc.textContent = entry.item.desc + '　·　' + entry.group;
    lightboxCount.textContent = (lbIndex + 1) + ' / ' + photoFlat.length;
  }

  function openLightbox(i) {
    if (!lightbox || !photoFlat.length) { return; }
    lbIndex = i;
    lbLastFocus = document.activeElement;
    showLightboxItem();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    if (lightboxCloseBtn) { lightboxCloseBtn.focus(); }
  }

  function closeLightbox() {
    if (!lightbox) { return; }
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    if (lightboxImg) { lightboxImg.removeAttribute('src'); }
    if (lbLastFocus && typeof lbLastFocus.focus === 'function') { lbLastFocus.focus(); }
  }

  function stepLightbox(delta) {
    if (!photoFlat.length) { return; }
    lbIndex = (lbIndex + delta + photoFlat.length) % photoFlat.length;
    showLightboxItem();
  }

  document.addEventListener('click', function (e) {
    var item = e.target && e.target.closest ? e.target.closest('.gallery-item') : null;
    if (!item) { return; }
    var ext = item.getAttribute('data-href');
    if (ext) { window.open(ext, '_blank', 'noopener'); return; }
    openLightbox(parseInt(item.getAttribute('data-index'), 10));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (!lightbox || !lightbox.classList.contains('open')) {
      if ((e.key === 'Enter' || e.key === ' ') &&
          e.target && e.target.classList && e.target.classList.contains('gallery-item')) {
        e.preventDefault();
        openLightbox(parseInt(e.target.getAttribute('data-index'), 10));
      }
      return;
    }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
  });

  if (lightboxCloseBtn) { lightboxCloseBtn.addEventListener('click', closeLightbox); }
  if (lightboxPrevBtn) { lightboxPrevBtn.addEventListener('click', function () { stepLightbox(-1); }); }
  if (lightboxNextBtn) { lightboxNextBtn.addEventListener('click', function () { stepLightbox(1); }); }
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightboxBackdrop || e.target === lightboxStage) { closeLightbox(); }
    });
  }

  /* ==================== 全屏弹层播放器（项目信息表 + 上/下一部 + 加载失败重试） ==================== */
  var modal = byId('playerModal');
  var modalBackdrop = byId('modalBackdrop');
  var modalCloseBtn = byId('modalClose');
  var modalPrevBtn = byId('modalPrev');
  var modalNextBtn = byId('modalNext');
  var modalIndexEl = byId('modalIndex');
  var modalVideo = byId('modalVideo');
  var modalVideoError = byId('modalVideoError');
  var modalRetryBtn = byId('modalRetryBtn');
  var modalTitle = byId('modalTitle');
  var modalSub = byId('modalSub');
  var modalFacts = byId('modalFacts');
  var lastFocus = null;
  var currentWorkIdx = -1;
  var currentWorkId = '';
  var currentVideoUrl = '';

  function renderProjectFacts(work) {
    if (!modalFacts) { return; }
    var rows = [];
    if (work.role) { rows.push({ k: '担任角色', v: work.role }); }
    if (work.team) { rows.push({ k: '协作方式', v: work.team }); }
    if (work.tools && work.tools.length) { rows.push({ k: '核心工具', v: work.tools.join(' · ') }); }
    if (work.duration) { rows.push({ k: '作品时长', v: work.duration }); }
    if (work.result) { rows.push({ k: '成果与数据', v: work.result }); }
    if (work.scale) { rows.push({ k: work.kindLabel || '项目场景', v: work.scale }); }
    if (work.teamSize) { rows.push({ k: '团队规模', v: work.teamSize }); }
    if (!rows.length) {
      modalFacts.innerHTML = '';
      modalFacts.hidden = true;
      return;
    }
    modalFacts.hidden = false;
    modalFacts.innerHTML = rows.map(function (r) {
      return '<div><dt>' + r.k + '</dt><dd>' + r.v + '</dd></div>';
    }).join('');
  }

  function filmReading(note) {
    var refs = (note.refs || []).map(function (ref) {
      return '<a href="' + viewerHref(fileUrl(ref[1])) + '" target="_blank" rel="noopener noreferrer">' + ref[0] + ' ↗</a>';
    }).join('');
    var shots = note.steps.map(function (step) {
      var time = ('0' + Math.floor(step.at / 60)).slice(-2) + ':' + ('0' + step.at % 60).slice(-2);
      return '<li><button class="film-shot" type="button" data-shot="' + step.at + '" aria-label="从 ' + time + ' 播放，' + step.title + '">' +
        '<span class="film-shot-frame"><img width="840" height="472" loading="lazy" src="' + imgUrl(step.frame) + '" alt="">' +
        '<span class="film-clock">▶ ' + time + '</span></span><strong>' + step.title + '</strong></button>' +
        '<p>' + step.text + '</p></li>';
    }).join('');
    return '<div class="film-reading">' +
      '<h5 class="shot-label">剪辑笔记<span>点画面，从对应时刻播放</span></h5>' +
      '<ol class="film-sequence">' + shots + '</ol>' +
      '<p class="film-after">' + note.after + '</p>' +
      '<details class="film-research"' + (refs ? ' open' : '') + '><summary>' + note.more + '</summary>' +
      note.notes.map(function (part) {
        var still = part[2] ? '<img loading="lazy" width="840" height="472" src="' + imgUrl(part[2]) + '" alt="' + part[3] + '">' : '';
        return '<div><h6>' + part[0] + '</h6>' + still + '<p>' + part[1] + '</p></div>';
      }).join('') +
      (refs ? '<nav aria-label="调研资料">' + refs + '</nav>' : '') +
      '</details></div>';
  }

  function playShot(at) {
    if (!currentVideoUrl || !modalVideo) { return; }
    byId('modalContent').scrollTop = 0;
    modalVideo.focus({ preventScroll: true });
    // Before metadata arrives, assigning currentTime sets the media start position.
    modalVideo.currentTime = at;
    var playback = modalVideo.play();
    if (playback) {
      playback.catch(function (err) {
        if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') { showVideoError(); }
      });
    }
  }

  byId('modalCase').addEventListener('click', function (event) {
    var shot = event.target.closest('[data-shot]');
    if (shot) { playShot(Number(shot.dataset.shot)); }
  });
  byId('filmNotesButton').addEventListener('click', function () {
    modalVideo.pause();
    var target = byId('modalCase').querySelector('.case-focus');
    if (!target) { return; }
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    var panel = byId('modalContent');
    panel.scrollTop += target.getBoundingClientRect().top - panel.getBoundingClientRect().top - 42;
  });

  function renderShangeBoards() {
    var base = IMG_BASE + 'images/gallery/shange-boards-20261205/';
    var boards = [
      { file: 'experience.jpg', title: '01 · 空间体验与声光反馈', text: '从靠近、进入到离开，标出观众的动线以及声音输入、处理和灯光输出。' },
      { file: 'structure.jpg', title: '02 · 五层结构与体验时间轴', text: '用剖解图对照场地、内骨骼、空间形态、声光反馈和叙事五层。' }
    ];
    return '<section class="xiuzang-evidence" aria-label="《山歌回音壁》展板">' +
      '<p class="case-kicker">DESIGN BOARDS · 空间装置展板</p>' +
      '<h5>从观众动线到装置结构</h5>' +
      '<p class="case-idea">以下为方案展板，点图可在本站放大查看。</p>' +
      boards.map(function (board) {
        var url = base + board.file;
        return '<figure class="case-photo xiuzang-evidence-frame">' +
          '<button type="button" data-portfolio-image class="asset-preview-button" aria-label="放大预览：' + board.title + '">' +
          '<img src="' + url + '" alt="' + board.title + '" width="2048" height="1143" loading="lazy" decoding="async"></button>' +
          '<figcaption><b>' + board.title + '</b><p>' + board.text + '</p></figcaption></figure>';
      }).join('') + '</section>';
  }


  var CASE_MATERIALS = {"ai_yangyangtang":{"title":"《盐阳叹》","role":"参与视觉叙事、视频生成、剪辑与调色。","assets":[["images/film-notes/yangyangtang-19.jpg","道具｜剑：用来交代廪君的选拔"],["images/film-notes/yangyangtang-28.jpg","场景｜清江水域与舟"],["images/film-notes/yangyangtang-61.jpg","视觉意象｜蓝蝶群"]],"script":"assets/case-materials/yangyangtang-script.html","scriptLabel":"打开《盐阳叹》剧本与设定 · 网页阅读","process":"从《巴务相》的选首领、过滩压缩到剑与舟；把时间留给盐神阻行与诀别。成片用短弓影带过动作，把尾段留给歌声和蓝蝶。","gap":"尚无可对应到本成片的原始角色三视图、分镜表或生成画布截图。"},"ai_doubao":{"title":"《小奶与小美》","role":"参与执行导演、视频生成与后期。","assets":[["images/film-notes/doubao-12.jpg","角色与版式｜记者豆包、新闻直播包装"],["images/film-notes/doubao-20.jpg","角色表演｜记者镜头与直播画面"],["images/film-notes/doubao-29.jpg","角色与场景｜对峙双方"]],"process":"先用新闻播报建立一本正经的口吻，再用踩旗照交代冲突。来电打断对决，剪辑保留双方等待的反应，笑点落在动作突然停下来。","gap":"角色、场景、道具原图与分镜提示词来自前期制作资料；成片截图单独标注，未作生成画布使用。","script":"assets/case-materials/doubao-script.html","scriptLabel":"打开第 2 集《混战》v17 剧本 · 网页阅读","assetOriginals":[["assets/case-materials/doubao-red-scarf-turnaround.webp","红围巾角色｜正面特写与正、侧、背三视图"],["assets/case-materials/doubao-winged-dragon.webp","飞翼造型｜角色正面资产原图"]],"assetArchive":[["assets/case-materials/doubao-ep2-asset-02.webp","金鬃四足形态"],["assets/case-materials/doubao-ep2-asset-03.webp","黄衣角色 · 站姿"],["assets/case-materials/doubao-ep2-asset-04.webp","奶龙 · 粉色长发圆肚"],["assets/case-materials/doubao-ep2-asset-05.webp","奶龙 · 豹纹披肩迪斯科"],["assets/case-materials/doubao-ep2-asset-06.webp","奶龙 · 多头幼体 · 红蓝飘带"],["assets/case-materials/doubao-ep2-asset-07.webp","奶龙 · 金甲骷髅盾"],["assets/case-materials/doubao-ep2-asset-08.webp","奶龙 · 四足金鬃毛"],["assets/case-materials/doubao-ep2-asset-09.webp","奶龙 · 国风神兽水海"],["assets/case-materials/doubao-ep2-asset-10.webp","奶龙 · 东方龙形图腾"],["assets/case-materials/doubao-ep2-asset-11.webp","奶龙 · 黑红火焰纹紫珠"],["assets/case-materials/doubao-ep2-asset-12.webp","金甲角色 · 站姿"],["assets/case-materials/doubao-ep2-asset-13.webp","奶龙 · 学士帽法师 · 符纸蓝火"],["assets/case-materials/doubao-ep2-asset-14.webp","紫色学士帽法师 · 蓝火符纸"],["assets/case-materials/doubao-ep2-asset-15.webp","奶龙 · 熔岩态材质图"],["assets/case-materials/doubao-ep2-asset-16.webp","奶龙 · 冥幽态粉鬃"],["assets/case-materials/doubao-ep2-asset-17.webp","袋鼠 · 女仆装抱胸"],["assets/case-materials/doubao-ep2-asset-18.webp","袋鼠 · 古代武将12只群像"],["assets/case-materials/doubao-ep2-asset-20.webp","奶龙 · 田园武侠12只群像"],["assets/case-materials/doubao-ep2-asset-23.webp","袋鼠 · 18只带小传群像"],["assets/case-materials/doubao-ep2-asset-24.webp","袋鼠 · 混搭风12只群像"],["assets/case-materials/doubao-ep2-asset-25.webp","奶龙 · 黑西装商务"],["assets/case-materials/doubao-ep2-asset-26.webp","奶龙 · 粉POLO躺倒大脚"],["assets/case-materials/doubao-ep2-asset-27.webp","袋鼠 · 金黑花衫踩凳"],["assets/case-materials/doubao-ep2-asset-28.webp","袋鼠 · 白T拖鞋日常"],["assets/case-materials/doubao-ep2-asset-29.webp","金羽形态 · 设计备选"],["assets/case-materials/doubao-ep2-asset-30.webp","袋鼠 · 战甲皮肤三格"],["assets/case-materials/doubao-ep2-asset-31.webp","袋鼠 · 黄夹克紫发虎纹"]],"propOriginals":[["assets/case-materials/doubao-ep2-asset-21.webp","阵营旗 · 袋鼠红旗"],["assets/case-materials/doubao-ep2-asset-22.webp","阵营旗 · 奶龙黑旗"]],"sceneOriginals":[["assets/case-materials/doubao-ep2-scene.webp","红光战场 · 场景构图与氛围设定"]],"shotlist":"assets/case-materials/doubao-ep2-shotlist.html"},"ai_yegou":{"title":"《野生狗奶》","role":"参与执行导演、视频生成与后期。","assets":[["images/film-notes/yegou-2.jpg","道具｜蓝白包装，追逐中的识别锚点"],["images/film-notes/yegou-6.jpg","角色与道具｜抢夺发生时的持物关系"],["images/film-notes/yegou-218.jpg","角色关系｜少年与首领的回忆"]],"process":"先让观众看清道具，再通过持物人和对手的反应交代每一轮换手。少年折返时补关系回忆，最后才揭开他抢奶是为了救人。","gap":"归档人物三视图、场景原图和分镜方案已补。成片对照与后期验收单独标注，不当作生成画布。","evidence":[["assets/case-materials/yegou-upscale.jpg","后期验收：960×544 原片与 1920×1088 上线版对比"]],"script":"assets/case-materials/yegou-script.html","scriptLabel":"打开最终修订开拍版剧本 · 网页阅读","assetOriginals":[["assets/case-materials/yegou-character-01.webp","黑红长袍角色 · 正面特写与三视图"],["assets/case-materials/yegou-character-02.webp","蓝发银衣角色 · 正面特写与三视图"],["assets/case-materials/yegou-character-03.webp","浅蓝衣角色 · 正面特写与三视图"],["assets/case-materials/yegou-character-04.webp","束发黑白衣角色 · 正面特写与三视图"],["assets/case-materials/yegou-character-05.webp","蓝鬃兽人铠甲 · 正面特写与三视图"]],"sceneOriginals":[["assets/case-materials/yegou-scene.webp","遗迹大殿 · 场景设定图"]],"shotlist":"assets/case-materials/yegou-shotlist.html","shotlistLabel":"阅读 16 场分镜与生成提示词"},"ai_dasheng":{"title":"《灾厄战线》","role":"该页展示概念与成片对照，不把无法核实的个人分工写成独立制作。","assets":[["images/film-notes/dasheng-5.jpg","生物｜巨兽竖瞳与人物尺度"],["images/film-notes/dasheng-25.jpg","能力效果｜掌心水旋"],["images/film-notes/dasheng-89.jpg","能力效果｜力量汇流与灾害尺度"]],"process":"先用巨兽竖瞳和人影建立比例；在巨浪与掌心之间匹配水旋形态，交代能力；最后把联手一击拉远到太空尺度，留下威胁。","gap":"同页剧本入口已补入 v3 原稿的角色三视图；下方成片对照不是生成截图，尚未补入生成画布。","evidence":[["assets/case-materials/dasheng-cover-a.jpg","封面候选 A｜看见人物与巨兽眼睛的尺度差"],["assets/case-materials/dasheng-cover-b.jpg","封面候选 B｜把焦点压在竖瞳上"]],"script":"assets/case-materials/dasheng-script.html","scriptLabel":"打开剧本、设定与 5 张角色三视图 · 网页阅读"},"ai_cannes":{"title":"《倒退的棕榈叶》","role":"团队项目，参与全流程，主要负责视频生成与后期。","assets":[["images/film-notes/cannes-65.jpg","角色与场景｜江澜、傍晚车内"],["images/film-notes/cannes-158.jpg","场景｜影节宫台阶，承载父女站位"],["images/film-notes/cannes-206.jpg","角色与道具｜长大的小雨、布偶熊"]],"process":"车内承诺和生日闪回穿插，让观众先知道父亲曾经失约；影节宫用台阶距离拍他的选择；病房监护声先进入幻境，最后画面回到海边。","gap":"这里只展示制作画布截图与玩具熊节点预览，不提供团队画布链接。","script":"assets/case-materials/cannes-script.html","canvas":[["assets/case-materials/cannes-tapnow-workflow.webp","TapNow 团队画布｜角色和场景参考、静帧与视频节点的实际连线"],["assets/case-materials/cannes-teddy-node-preview.webp","玩具熊｜从项目画布下载的节点预览（200 × 112，不是高清原件）"]]}};

  function caseMaterialsMarkup(id) {
    var isScene = id === 'ai_xiuzhang';
    if (!isScene && !CASE_MATERIALS[id]) { return ''; }
    var label = isScene ? '场景资产 · 39 张原附件图' : '制作资料 · 设定、资产与分镜';
    return '<section class="xiuzang-process case-materials-entry">' +
      '<div class="case-links"><button class="xiuzang-open-characters" type="button" data-case-materials="' + id + '" aria-haspopup="dialog">' +
      '<span>' + label + '</span><small>点开查看 ↗</small></button></div>' +
      '<dialog class="xiuzang-characters case-materials-dialog" id="caseMaterialsDialog" aria-labelledby="caseMaterialsTitle">' +
      '<header><div><h4 id="caseMaterialsTitle"></h4></div><form method="dialog"><button type="submit" autofocus>关闭</button></form></header>' +
      '<div class="case-materials-body"></div></dialog></section>';
  }

  function openCaseMaterials(button) {
    var id = button.dataset.caseMaterials;
    var panel = byId('caseMaterialsDialog');
    if (!panel || panel.open) { return; }
    var body = panel.querySelector('.case-materials-body');
    if (!panel.dataset.ready) {
      function el(tag, content, parent, className) {
        var node = document.createElement(tag);
        if (content) { node.textContent = content; }
        if (className) { node.className = className; }
        if (parent) { parent.appendChild(node); }
        return node;
      }
      function pictures(cards, target, raw, layout) {
        var grid = el('div', '', target, 'xiuzang-evidence-grid' + (layout ? ' ' + layout : ''));
        cards.forEach(function (item) {
          var figure = el('figure', '', grid);
          var a = el('button', '', figure, 'asset-preview-button');
          a.type = 'button';
          a.setAttribute('data-portfolio-image', '');
          a.setAttribute('aria-label', '放大预览：' + item[1]);
          var img = el('img', '', a);
          img.src = raw ? item[0] : imgUrl(item[0], 700);
          img.alt = item[1]; img.loading = 'lazy'; img.decoding = 'async';
          el('figcaption', item[1], figure);
        });
      }
      if (id === 'ai_xiuzhang') {
        byId('caseMaterialsTitle').textContent = '《绣藏》场景资产';
        el('p', '直接展示飞书场景附件里的原图内容。网页图做了压缩，保留全幅；同一图片的重复附件只显示一次。', body);
        var sceneData = [{"file":"scene-01.jpg","label":"机关门","type":"场景图"},{"file":"scene-02.jpg","label":"检测室","type":"场景图"},{"file":"scene-03.jpg","label":"机械手细节","type":"场景图"},{"file":"scene-04.jpg","label":"360 全景 04","type":"360 全景"},{"file":"scene-05.jpg","label":"360 全景 05","type":"360 全景"},{"file":"scene-06.jpg","label":"圆形机关空间","type":"场景图"},{"file":"scene-07.jpg","label":"场景图 07","type":"场景图"},{"file":"scene-08.jpg","label":"场景图 08","type":"场景图"},{"file":"scene-09.jpg","label":"藏忆阁 · 书架与地面光纹","type":"场景图"},{"file":"scene-10.jpg","label":"藏忆阁 · 侧光","type":"场景图"},{"file":"scene-11.jpg","label":"藏忆阁 · 藏品陈列","type":"场景图"},{"file":"scene-12.jpg","label":"场景图 12","type":"场景图"},{"file":"scene-13.jpg","label":"360 全景 13","type":"360 全景"},{"file":"scene-14.jpg","label":"360 全景 14","type":"360 全景"},{"file":"scene-15.jpg","label":"转运舱 · 造型方案","type":"道具参考"},{"file":"scene-16.jpg","label":"转运舱 · 设定稿","type":"道具参考"},{"file":"scene-17.jpg","label":"场景图 17","type":"场景图"},{"file":"scene-18.jpg","label":"场景图 18","type":"场景图"},{"file":"scene-19.jpg","label":"场景图 19","type":"场景图"},{"file":"scene-20.jpg","label":"场景图 20","type":"场景图"},{"file":"scene-21.jpg","label":"场景图 21","type":"场景图"},{"file":"scene-22.jpg","label":"场景图 22","type":"场景图"},{"file":"scene-23.jpg","label":"场景图 23","type":"场景图"},{"file":"scene-24.jpg","label":"培养室","type":"场景图"},{"file":"scene-25.jpg","label":"培养室 · 同组场景","type":"场景图"},{"file":"scene-26.jpg","label":"360 全景 26","type":"360 全景"},{"file":"scene-27.jpg","label":"360 全景 27","type":"360 全景"},{"file":"scene-28.jpg","label":"360 全景 28","type":"360 全景"},{"file":"scene-29.jpg","label":"360 全景 29","type":"360 全景"},{"file":"scene-30.jpg","label":"360 全景 30","type":"360 全景"},{"file":"scene-31.jpg","label":"360 全景 31","type":"360 全景"},{"file":"scene-32.jpg","label":"场景图 32","type":"场景图"},{"file":"scene-33.jpg","label":"360 全景 33","type":"360 全景"},{"file":"scene-34.jpg","label":"360 全景 34","type":"360 全景"},{"file":"scene-35.jpg","label":"360 全景 35","type":"360 全景"},{"file":"scene-36.jpg","label":"场景图 36","type":"场景图"},{"file":"scene-37.jpg","label":"场景图 37","type":"场景图"},{"file":"scene-38.jpg","label":"环形空间 · 红光版本","type":"场景图"},{"file":"scene-39.jpg","label":"环形空间 · 全景","type":"360 全景"}];
        ['场景图', '360 全景', '道具参考'].forEach(function (type) {
          var list = sceneData.filter(function (item) { return item.type === type; });
          el('h5', type + ' · ' + list.length + ' 张', body);
          pictures(list.map(function (item) {
            return ['assets/images/xiuzang/scenes/' + item.file, item.label];
          }), body, true);
        });
      } else {
        var data = CASE_MATERIALS[id], note = PROJECT_NOTES[id];
        byId('caseMaterialsTitle').textContent = data.title + ' · 制作资料';
        el('p', data.role, body);
        if (data.script) {
          var scriptRow = el('div', '', body, 'case-links');
          var scriptLink = el('a', data.scriptLabel || '打开归档剧本 · 网页阅读', scriptRow);
          scriptLink.href = data.script;
          scriptLink.classList.add('case-script-link');
          if (data.shotlist) {
            var shotLink = el('a', data.shotlistLabel || '阅读 19 组分镜与生成提示词', scriptRow);
            shotLink.href = data.shotlist;
            shotLink.classList.add('case-script-link');
          }
        }
        if (id === 'ai_doubao' || id === 'ai_yegou') {
          var sceneRow = el('div', '', body, 'case-links');
          var sceneLink = el('a', '查看两部短片的场景参考 · 5 张图', sceneRow);
          sceneLink.href = 'assets/case-materials/clan-scene-reference.html';
          sceneLink.classList.add('case-script-link');
        }
        el('h5', '故事与世界观设定', body);
        el('p', note.setting, body);
        el('p', note.idea, body);
        if (data.assetOriginals) {
          el('h5', '角色资产 · 原图', body);
          pictures(data.assetOriginals, body, true, 'case-original-grid');
        }
        if (data.assetArchive) {
          var archive = el('details', '', body, 'case-assets-fold');
          el('summary', '展开其余 ' + data.assetArchive.length + ' 张角色资产原图', archive);
          pictures(data.assetArchive, archive, true, 'case-original-grid');
        }
        if (data.sceneOriginals) {
          el('h5', '场景资产 · 原图', body);
          pictures(data.sceneOriginals, body, true, 'case-canvas-grid');
        }
        if (data.propOriginals) {
          el('h5', '道具资产 · 两面阵营旗', body);
          pictures(data.propOriginals, body, true, 'case-original-grid');
        }
        if (data.canvas) {
          el('h5', '制作流程 · 画布与生成节点', body);
          pictures(data.canvas, body, true, 'case-canvas-grid');
        }
        el('h5', '资产对照 · 成片中可见的角色、场景与道具', body);
        el('p', '下列是从成片提取的画面，用来辨认资产在镜头里的实际用法；不是未找到的三视图、场景原图或生成截图。', body);
        pictures(data.assets, body, false);
        el('h5', '镜头拆解 · 按现有成片整理', body);
        el('p', data.process, body);
        var steps = el('ol', '', body, 'case-materials-steps');
        note.steps.forEach(function (step) {
          var m = Math.floor(step.at / 60), s = String(step.at % 60).padStart(2, '0');
          var row = el('li', '', steps);
          el('strong', m + ':' + s + '  ' + step.title, row);
          el('p', step.text, row);
        });
        if (data.evidence) {
          el('h5', '后期制作留档', body);
          pictures(data.evidence, body, true);
        }
        el('p', data.gap, body, 'case-materials-source-note');
      }
      panel.addEventListener('close', function () { if (button.isConnected) { button.focus(); } });
      panel.dataset.ready = 'yes';
    }
    if (modalVideo) { modalVideo.pause(); }
    panel.showModal();
  }



  function openXiuzangCharacters(button) {
    var dialog = byId('xiuzangCharacters');
    if (!dialog) { return; }
    if (!dialog.dataset.ready) {
      var files = PROCESS_GALLERY.reduce(function (items, group) {
        if (group.en !== 'CHARACTER CONSISTENCY') { return items; }
        return items.concat(group.items.filter(function (it) {
          return /^assets\/images\/xiuzang\/xiuzang_char_\d{2}\.jpg$/.test(it.src);
        }));
      }, []);
      var grid = dialog.querySelector('.xiuzang-evidence-grid');
      files.forEach(function (item) {
        var figure = document.createElement('figure');
        var anchor = document.createElement('button');
        anchor.type = 'button';
        anchor.className = 'asset-preview-button';
        anchor.setAttribute('data-portfolio-image', '');
        anchor.setAttribute('aria-label', '放大预览：' + item.title);
        var img = document.createElement('img');
        img.src = item.src;
        img.alt = item.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        var caption = document.createElement('figcaption');
        caption.textContent = item.title;
        anchor.appendChild(img);
        figure.appendChild(anchor);
        figure.appendChild(caption);
        grid.appendChild(figure);
      });
      dialog.addEventListener('close', function () { if (button.isConnected) { button.focus(); } });
      dialog.dataset.ready = 'true';
    }
    if (!dialog.open) {
      if (modalVideo) { modalVideo.pause(); }
      dialog.showModal();
    }
  }

  function renderXiuzangProcess() {
    var root = 'assets/images/xiuzang/';
    function doc(path, label) {
      return '<div class="case-links"><a href="' + viewerHref(fileUrl(path)) + '"><span>' + label + '</span><small>在线阅读 ↗</small></a></div>';
    }
    function shot(file, caption) {
      return '<figure><button type="button" data-portfolio-image class="asset-preview-button" aria-label="放大预览：' + caption + '"><img src="' + root + file + '" alt="' + caption + '" loading="lazy" decoding="async"></button><figcaption>' + caption + '</figcaption></figure>';
    }
    function group(title, intro, files, links, expanded) {
      return '<details' + (expanded ? ' open' : '') + '><summary>' + title + '</summary><p>' + intro + '</p>' + (links || '') +
        '<div class="xiuzang-evidence-grid">' + files.map(function (f) { return shot(f[0], f[1]); }).join('') + '</div></details>';
    }
    return '<section class="xiuzang-process" aria-label="绣藏制作过程"><h4>《绣藏》怎么做出来的</h4>' +
      '<p>这是团队制作的 2:56 预告片。我是主创之一，下方把剧本、分镜与资产按制作阶段摆在一起；分集开发材料不等于已交付的成片。</p>' +
      group('01 / PV 预告片：剧本与分镜', '可以先看剧本里染婆与墨尘的关系，再对照分镜稿和上面的成片，看看两次握手的位置和叙事作用。', [
        ['xiuzang_pv_board_01.jpg', 'PV 分镜原稿 · 第 1 页'],
        ['xiuzang_pv_board_02.jpg', 'PV 分镜原稿 · 第 2 页'],
        ['xiuzang_pv_board_03.jpg', 'PV 分镜原稿 · 第 3 页'],
        ['xiuzang_pv_board_04.jpg', 'PV 分镜原稿 · 第 4 页'],
        ['xiuzang_pv_board_05.jpg', 'PV 分镜原稿 · 第 5 页']
      ], doc('docs/xiuzang_script.pdf', '看 PV 剧本 · 14 页') + doc('docs/xiuzang_pv_storyboard.pdf', '看 PV 完整分镜 · 30 页'), true) +
      '<div class="case-links"><button class="xiuzang-open-characters" type="button" data-xiuzang-characters aria-haspopup="dialog">' +
        '<span>人物资产 · 19 张三视图</span><small>查看整套 ↗</small></button></div>' +
      '<dialog class="xiuzang-characters" id="xiuzangCharacters" aria-labelledby="xiuzangCharactersTitle">' +
        '<header><div><h4 id="xiuzangCharactersTitle">《绣藏》人物资产</h4><p>19 张定妆与三视图，含同一角色的不同版本。点图可在本站放大查看。</p></div>' +
        '<form method="dialog"><button type="submit" autofocus>关闭</button></form></header>' +
        '<div class="xiuzang-evidence-grid"></div></dialog>' +
      group('02 / 分集开发：分镜与角色', '按原表标记展示分集资料。预告片剧本不作为第 1–3 集剧本；目前这里只展示已核对的分集分镜截图。', [
        ['xiuzang_story_ep1.jpg', '第 1 集 · 分镜表与草图'],
        ['xiuzang_story_pv2.jpg', '原表标签：PV 预告／第 2 集'],
        ['xiuzang_story_ep3.jpg', '第 3 集 · 分镜表'],
        ['xiuzang_story_chars.jpg', '跨集素材 · 分镜角色表']
      ]) +
      caseMaterialsMarkup('ai_xiuzhang') +
      group('03 / 道具资产 · 4 张原图', '同一项目共用的道具资产，点击图片查看大图。', [
        ['props/transfer-01.jpg', '转运舱 · 方案一'],
        ['props/transfer-02.jpg', '转运舱 · 方案二'],
        ['props/detector.jpg', '小型检测器'],
        ['props/nutrition.jpg', '营养液']
      ]) + '</section>';
  }


  function renderProjectNotes(id) {
    var note = PROJECT_NOTES[id];
    if (!note) { return ''; }
    var readableDocs = note.docs.filter(function (doc) { return !doc.download; });
    var photos = note.images.map(function (src) {
      var index = -1;
      for (var i = 0; i < photoFlat.length; i++) {
        if (photoFlat[i].item.src === src) { index = i; break; }
      }
      if (index < 0) { return ''; }
      var item = photoFlat[index].item;
      return '<button class="case-photo" type="button" data-case-photo="' + index + '">' +
        '<img src="' + imgUrl(src) + '" alt="' + item.title + '" width="320" height="240" loading="lazy" decoding="async">' +
        '<span>' + item.title + ' ＋</span></button>';
    }).join('');
    return '<section class="project-note" aria-label="案例拆解">' +
      '<p class="case-kicker">' + (note.notes ? 'STORY &amp; EDITING · 故事与剪辑' : 'CASE STUDY · 工作流与案例拆解') + '</p>' +
      (note.setting ? '<section class="film-world"><h4>世界观</h4><p>' + note.setting + '</p></section>' : '') +
      '<h4 class="case-focus">' + note.focus + '</h4><p class="case-idea">' + note.idea + '</p>' +
      (id === 'itd_shange' ? renderShangeBoards() : '') +
      (note.notes ? filmReading(note) : '<ol class="case-steps">' + note.steps.map(function (step, i) {
        return '<li><span class="case-step-num">0' + (i + 1) + '</span><h5>' + step.title + '</h5><p>' + step.text + '</p></li>';
      }).join('') + '</ol>') +
      (id === 'ai_xiuzhang' ? renderXiuzangProcess() : caseMaterialsMarkup(id)) +
      (photos ? '<div class="case-photos">' + photos + '</div>' : '') +
      (readableDocs.length ? '<div class="case-links">' + readableDocs.map(function (doc) {
        return '<a href="' + viewerHref(doc.href) + '" target="_blank" rel="noopener">' +
          '<span>' + doc.label + '</span><small>' + doc.kind + ' ↗</small></a>';
      }).join('') + '</div>' : '') + '</section>';
  }

  function hideVideoError() {
    if (modalVideoError) { modalVideoError.hidden = true; }
  }

  function showVideoError() {
    if (modal && modal.classList.contains('open') && modalVideoError && currentVideoUrl) {
      modalVideoError.hidden = false;
    }
  }


  /* ==================== 个人 Showreel 播放 ==================== */
  var SHOWREEL_SRC = LOCAL_PREVIEW ? 'assets/videos/chenjinyu_showreel_60s_1080p.mp4'
    : 'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/videos/chenjinyu_showreel_60s_1080p.mp4';
  var SHOWREEL_POSTER = imgUrl('assets/images/showreel_cover.jpg');

  function openShowreel() {
    if (!modal) { return; }
    var escHint = document.querySelector('.modal-esc-hint');
    if (escHint) { escHint.textContent = 'ESC 关闭'; }
    var wasOpen = modal.classList.contains('open');
    if (!wasOpen) { lastFocus = document.activeElement; }
    currentWorkIdx = -1;
    hideVideoError();
    modal.classList.add('showreel-mode');

    var wrap = byId('modalVideoWrap');
    var bili = byId('modalBili');
    if (wrap) { wrap.classList.remove('bili-mode'); }
    if (bili) { bili.classList.remove('active'); bili.innerHTML = ''; }

    currentVideoUrl = SHOWREEL_SRC;
    modalVideo.pause();
    modalVideo.setAttribute('preload', 'auto');
    modalVideo.setAttribute('poster', SHOWREEL_POSTER);
    modalVideo.setAttribute('src', SHOWREEL_SRC);
    modalVideo.autoplay = true;
    modalVideo.load();
    var playPromise = modalVideo.play();
    if (playPromise && playPromise.catch) { playPromise.catch(function () {}); }

    if (modalIndexEl) { modalIndexEl.textContent = 'SHOWREEL'; }
    if (modalTitle) { modalTitle.textContent = '个人 Showreel · 60 秒'; }
    if (modalSub) { modalSub.innerHTML = '<b>2026</b>混剪 · 16 部作品高光片段'; }
    renderProjectFacts({});
    byId('modalDescription').textContent = '从 16 部作品中精选的 60 秒混剪：打铁花非遗数字装置、东方水墨 AI 影像、AI 漫剧与实时交互装置。';
    byId('modalTags').innerHTML = '<li>Showreel</li><li>2026</li><li>1080p</li>';
    byId('modalCase').innerHTML = '';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    byId('modalContent').scrollTop = 0;
    if (modalCloseBtn) { modalCloseBtn.focus(); }
  }

  function openPlayer(id, keepFocus) {
    var escHint = document.querySelector('.modal-esc-hint');
    if (escHint) { escHint.textContent = 'ESC 关闭 · ←/→ 切换'; }
    var idx = findWorkIndex(id);
    if (idx < 0 || !modal) { return; }
    var work = WORKS[idx];
    currentWorkId = id;
    var wasOpen = modal.classList.contains('open');
    if (!wasOpen) { lastFocus = document.activeElement; }
    currentWorkIdx = idx;
    hideVideoError();

    var wrap = byId('modalVideoWrap');
    var bili = byId('modalBili');

    if (work.bili && wrap && bili) {
      currentVideoUrl = '';
      wrap.classList.add('bili-mode');
      bili.classList.add('active');
      bili.innerHTML = '<iframe src="//player.bilibili.com/player.html?bvid=' + encodeURIComponent(work.bili) +
        '&page=1&autoplay=0&high_quality=1&danmaku=0&as_wide=1" scrolling="no" frameborder="0" allowfullscreen></iframe>';
      modalVideo.removeAttribute('src');
      modalVideo.load();
    } else {
      if (wrap) { wrap.classList.remove('bili-mode'); }
      if (bili) { bili.classList.remove('active'); bili.innerHTML = ''; }
      var base = LOCAL_PREVIEW && work.dir === 'ai' ? 'videos/' : VIDEO_BASE;
      currentVideoUrl = base + (work.videoFile || (work.id + '.mp4'));
      modalVideo.pause();
      modalVideo.setAttribute('preload', 'none');
      modalVideo.setAttribute('poster', imgUrl(work.poster || ('images/posters/' + work.id + '.jpg')));
      modalVideo.setAttribute('src', currentVideoUrl);
      modalVideo.autoplay = false;
    }

    if (modalIndexEl) { modalIndexEl.textContent = (idx + 1) + ' / ' + WORKS.length; }
    modal.classList.toggle('film-mode', work.dir === 'ai');
    modalTitle.textContent = work.title;
    modalSub.textContent = work.dir === 'ai' ? [work.tags[0], work.duration, work.team, work.role].join(' · ') : '';
    if (work.dir !== 'ai') { modalSub.innerHTML = '<b>' + work.year + '</b>' + (work.credit || work.highlight || ''); }
    renderProjectFacts(work.dir === 'ai' ? {tools:work.tools, scale:work.tags[1], kindLabel:'创作方向', duration:work.duration} : work);
    byId('modalDescription').textContent = work.desc;
    if (work.dir === 'ai') {
      var storyLabel = document.createElement('strong');
      storyLabel.textContent = '一句话故事';
      byId('modalDescription').prepend(storyLabel);
    }
    byId('modalTags').innerHTML = work.tags.map(function (tag) { return '<li>' + tag + '</li>'; }).join('');
    byId('modalCase').innerHTML = renderProjectNotes(id);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    byId('modalContent').scrollTop = 0;
    if (!keepFocus && modalCloseBtn) { modalCloseBtn.focus(); }
  }

  function stepPlayer(delta) {
    if (currentWorkIdx < 0 || !WORKS.length) { return; }
    var next = (currentWorkIdx + delta + WORKS.length) % WORKS.length;
    openPlayer(WORKS[next].id, true);
  }

  function closePlayer() {
    currentWorkId = '';
    if (!modal) { return; }
    currentVideoUrl = '';
    hideVideoError();
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    var bili = byId('modalBili');
    if (bili) { bili.innerHTML = ''; bili.classList.remove('active'); }
    var wrap = byId('modalVideoWrap');
    if (wrap) { wrap.classList.remove('bili-mode'); }
    modal.classList.remove('showreel-mode', 'film-mode');
    modalVideo.autoplay = false;
    modalVideo.setAttribute('preload', 'none');
    if (lastFocus && typeof lastFocus.focus === 'function') { lastFocus.focus(); }
  }

  if (modalVideo) {
    modalVideo.addEventListener('error', showVideoError);
    modalVideo.addEventListener('loadeddata', hideVideoError);
    modalVideo.addEventListener('playing', hideVideoError);
  }
  if (modalRetryBtn) {
    modalRetryBtn.addEventListener('click', function () {
      if (!currentVideoUrl || !modalVideo) { return; }
      hideVideoError();
      var sep = currentVideoUrl.indexOf('?') === -1 ? '?' : '&';
      modalVideo.setAttribute('src', currentVideoUrl + sep + 'retry=' + Date.now());
      modalVideo.load();
      var p = modalVideo.play();
      if (p && p.catch) { p.catch(function () {}); }
    });
  }
  if (modalPrevBtn) { modalPrevBtn.addEventListener('click', function () { stepPlayer(-1); }); }
  if (modalNextBtn) { modalNextBtn.addEventListener('click', function () { stepPlayer(1); }); }

  document.addEventListener('click', function (e) {
    var showreelBtn = e.target && e.target.closest ? e.target.closest('[data-showreel]') : null;
    if (showreelBtn) {
      e.preventDefault();
      openShowreel();
      return;
    }
    var opener = e.target && e.target.closest ? e.target.closest('[data-open-work]') : null;
    if (opener) {
      e.preventDefault();
      openPlayer(opener.getAttribute('data-open-work'));
      return;
    }
    var materials = e.target && e.target.closest ? e.target.closest('[data-case-materials]') : null;
    if (materials) { openCaseMaterials(materials); return; }
    var characters = e.target && e.target.closest ? e.target.closest('[data-xiuzang-characters]') : null;
    if (characters) { openXiuzangCharacters(characters); return; }
    var photo = e.target && e.target.closest ? e.target.closest('[data-case-photo]') : null;
    if (photo) {
      modalVideo.pause();
      openLightbox(parseInt(photo.getAttribute('data-case-photo'), 10));
      return;
    }
    var card = e.target && e.target.closest ? e.target.closest('.work-card') : null;
    if (card) { openPlayer(card.getAttribute('data-id')); }
  });

  /* 键盘：ESC 关闭弹层；←/→ 切换作品；Enter/Space 打开卡片 */
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || document.querySelector('.xiuzang-characters[open]') || (lightbox && lightbox.classList.contains('open'))) { return; }
    if (modal && modal.classList.contains('open')) {
      if (e.key === 'Escape') { e.preventDefault(); closePlayer(); return; }
      if (modal.classList.contains('showreel-mode')) { return; }
      if (e.key === 'ArrowLeft' && document.activeElement !== modalVideo) { e.preventDefault(); stepPlayer(-1); return; }
      if (e.key === 'ArrowRight' && document.activeElement !== modalVideo) { e.preventDefault(); stepPlayer(1); return; }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') &&
        e.target && e.target.classList && e.target.classList.contains('work-card')) {
      e.preventDefault();
      openPlayer(e.target.getAttribute('data-id'));
    }
  });

  if (modalCloseBtn) { modalCloseBtn.addEventListener('click', closePlayer); }
  if (modalBackdrop) { modalBackdrop.addEventListener('click', closePlayer); }

  /* 弹层与灯箱焦点陷阱 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') { return; }
    var panel = lightbox && lightbox.classList.contains('open') ? lightbox :
      (modal && modal.classList.contains('open') ? modal : null);
    if (!panel) { return; }
    var controls = Array.prototype.filter.call(panel.querySelectorAll('button, summary, a[href], video[controls], [tabindex="0"]'), function (el) {
      return el.getClientRects().length && !el.disabled && !el.hidden;
    });
    var first = controls[0], last = controls[controls.length - 1];
    if (!first) { return; }
    if (!panel.contains(document.activeElement) || (e.shiftKey && document.activeElement === first)) {
      e.preventDefault(); (e.shiftKey ? last : first).focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  /* 全局图片失败兜底：替换为内联 SVG 占位（灰底 + 作品名），避免破图 */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG') { return; }
    if (t.dataset.fallbackDone === '1') { return; }
    t.dataset.fallbackDone = '1';
    t.src = fallbackSvg(t.getAttribute('alt') || '作品画面');
  }, true);

  /* ==================== 移动端导航折叠 ==================== */
  var navToggle = byId('navToggle');
  var navToggleLabel = navToggle && navToggle.querySelector('.nav-toggle-label');
  var siteNav = byId('siteNav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') {
        siteNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', function (e) {
      if (siteNav.classList.contains('open') && !siteNav.contains(e.target) && !navToggle.contains(e.target)) navToggle.click();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('open')) {
        navToggle.click();
        navToggle.focus();
      }
    });
  }

  /* ==================== 导航「更多」下拉 ==================== */
  (function () {
    var navMore = document.querySelector('.nav-more');
    var navMoreToggle = byId('navMoreToggle');
    if (!navMore || !navMoreToggle) { return; }
    function setOpen(open) {
      navMore.classList.toggle('open', open);
      navMoreToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    navMoreToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!navMore.classList.contains('open'));
    });
    document.addEventListener('click', function (e) {
      if (navMore.classList.contains('open') && !navMore.contains(e.target)) { setOpen(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setOpen(false); }
    });
    [].forEach.call(navMore.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
  })();




  /* ==================== 滚动渐入动画 ==================== */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ==================== 锚点跳转：即时强制显示目标区域（杜绝白屏） ==================== */
  function revealSectionById(id) {
    if (!id) { return; }
    var sec = byId(id);
    if (!sec) { return; }
    var els = sec.querySelectorAll('.reveal');
    for (var i = 0; i < els.length; i++) {
      els[i].classList.add('visible', 'force-visible');
    }
  }

  function initAnchorReveal() {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) { return; }
      var id = a.getAttribute('href').slice(1);
      if (!id) { return; }
      var secId = id.replace(/-(ip|poster|board|merch|concept|charsheet|prompt|storyboard|td|fanart|overview)$/i, '');
      revealSectionById(secId);
      setTimeout(function () { revealSectionById(secId); }, 120);
    });
    window.addEventListener('hashchange', function () {
      var h = location.hash.slice(1).replace(/-(ip|poster|board|merch|concept|charsheet|prompt|storyboard|td|fanart|overview)$/i, '');
      revealSectionById(h);
    });
    if (location.hash.length > 1) {
      var h0 = location.hash.slice(1).replace(/-(ip|poster|board|merch|concept|charsheet|prompt|storyboard|td|fanart|overview)$/i, '');
      revealSectionById(h0);
      setTimeout(function () { revealSectionById(h0); }, 200);
    }
  }

  /* ==================== 当前区块导航高亮 ==================== */
  function initActiveNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
    var header = document.querySelector('.site-header');
    var more = byId('navMoreToggle');
    var sections = links.map(function (a) {
      var hash = a.getAttribute('href');
      return { hash: hash, el: byId(hash.slice(1)), inMore: !!a.closest('.nav-more-menu') };
    }).filter(function (s) { return s.el; });
    if (!sections.length) { return; }

    var current = '';
    var scheduled = false;
    function select(hash) {
      if (hash === current) { return; }
      current = hash;
      var selected = links.find(function (a) { return a.getAttribute('href') === hash; });
      if (navToggleLabel && selected) {
        var label = selected.textContent.trim();
        navToggleLabel.textContent = label;
        navToggle.setAttribute('aria-label', '导航菜单，当前：' + label);
      }
      links.forEach(function (a) {
        var active = a.getAttribute('href') === hash;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      if (more) more.classList.toggle('section-active', sections.some(function (s) {
        return s.hash === hash && s.inMore;
      }));
    }
    function selectAnchor() {
      var hash = window.location.hash.replace(/^(#(?:gallery|process))-.+$/, '$1');
      if (sections.some(function (s) { return s.hash === hash; })) select(hash);
    }
    function followScroll() {
      scheduled = false;
      var line = Math.max(0, header ? header.getBoundingClientRect().bottom : 0) + 20;
      var hash = sections[0].hash;
      for (var i = 1; i < sections.length; i++) {
        if (sections[i].el.getBoundingClientRect().top > line) { break; }
        hash = sections[i].hash;
      }
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY >= max - 2) hash = sections[sections.length - 1].hash;
      select(hash);
    }
    function schedule() {
      if (scheduled) { return; }
      scheduled = true;
      window.requestAnimationFrame(followScroll);
    }

    select('#home');
    selectAnchor();
    links.forEach(function (a) {
      a.addEventListener('click', function () { select(a.getAttribute('href')); });
    });
    window.addEventListener('hashchange', function () { selectAnchor(); schedule(); });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    schedule();
  }

  /* ==================== 金色粒子背景 ==================== */
  function initParticles() {
    var host = byId('particles');
    if (!host) { return; }
    var count = window.innerWidth < 680 ? 26 : 55;
    var frag = document.createDocumentFragment();

    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var size = 2 + Math.random() * 3;
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (20 + Math.random() * 80).toFixed(2) + '%';
      s.style.width = size.toFixed(1) + 'px';
      s.style.height = size.toFixed(1) + 'px';
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
      s.style.setProperty('--o', (0.25 + Math.random() * 0.5).toFixed(2));
      s.style.animationDuration = (12 + Math.random() * 18).toFixed(1) + 's';
      s.style.animationDelay = (-Math.random() * 30).toFixed(1) + 's';
      frag.appendChild(s);
    }
    host.appendChild(frag);
  }

  /* ==================== 启动 ==================== */
  renderFeatured();
  renderDirections();
  renderWorks();
  if (byId('grid-ai')) {
    var extras = document.createElement('details');
    extras.className = 'ai-extra-video';
    extras.innerHTML = '<summary>更多影像 <span>1 部</span></summary>' +
      '<div class="ai-extra-content"><h3>《余韵》香水概念广告</h3>' +
      '<video controls playsinline preload="none" aria-label="《余韵》15 秒香水概念广告" ' +
      'poster="' + migratedAssetUrl('assets/images/afterglow_refined_cover.jpg') + '" src="' + migratedAssetUrl('assets/videos/afterglow_refined.mp4') + '"></video></div>';
    byId('grid-ai').insertAdjacentElement('afterend', extras);
    extras.addEventListener('toggle', function () {
      if (!extras.open) extras.querySelector('video').pause();
    });
  }
  renderGallery();
  renderProcess();
  renderWriting();
  renderCode();
  initReveal();
  initAnchorReveal();
  initGalleryTabs();
  initGalleryExpand();
  initCopyButtons();
  initCopyableMeta();
  initActiveNav();
  initParticles();

  /* 从文档预览返回时，按 ?work= 重新打开对应作品介绍 */
  try {
    var __wt = new URLSearchParams(location.search).get('work');
    if (__wt) { setTimeout(function () { openPlayer(__wt); }, 260); }
  } catch (e) {}

  /* ==================== 分类 Tab 横滑提示（移动端） ==================== */
  (function () {
    function initTabHints() {
      var bars = document.querySelectorAll('.gallery-tabs');
      if (!bars.length) { return; }
      [].forEach.call(bars, function (bar) {
        if (bar.dataset.hintBound === '1') { return; }
        bar.dataset.hintBound = '1';
        function update() {
          var canScroll = bar.scrollWidth - bar.clientWidth > 8;
          bar.classList.toggle('is-scrollable', canScroll);
          bar.classList.toggle('at-end', canScroll && bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 8);
        }
        bar.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
        setTimeout(update, 400);
      });
    }
    window.addEventListener('load', initTabHints);
    setTimeout(initTabHints, 800);
    setTimeout(initTabHints, 2000);
  })();

})();
