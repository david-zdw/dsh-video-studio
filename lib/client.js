/**
 * dsh-video-studio — browser half.
 *
 * Surfaces:
 *   sidebar.panellist        「视频工作台」
 *   main / key=video-studio  full workbench
 *
 * The client is a single React module (no JSX); all data comes from
 * /video-studio/* on the host half.
 */

window.__ModuleLoader__.load({
  id: 'dsh-video-studio-workbench',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports

    const React = require('react')
    const h = React.createElement
    const API = '/video-studio'
    const STYLE_ID = 'dsh-video-studio-styles'
    const VERSION = '0.1.0'

    const MODES = [
      { id: 'first-last', label: '首尾帧', hint: '2 图', desc: '首帧 + 尾帧，锁定起止画面' },
      { id: 'image', label: '图生视频', hint: '1 图', desc: '单张首帧延展成镜头' },
      { id: 'omni', label: '全能参考', hint: '多素材', desc: '图片 / 视频 / 音频参考' },
      { id: 'text', label: '文生视频', hint: '纯文本', desc: '只输入提示词，直接生成视频' },
    ]

    const PRESET_GROUPS = [
      {
            "id": "style",
            "label": "风格",
            "hint": "画面质感",
            "icon": "film",
            "options": [
                  {
                        "id": "gufeng-xianxia",
                        "label": "古偶仙侠风",
                        "desc": "真人写实柔焦、通透肌肤、古典仙侠",
                        "prompt": "媒介渲染：真人写实电影，柔焦，肌肤通透细腻；人物好看但各有辨识度，五官带个人特征，不做千篇一律的标准偶像脸。"
                  },
                  {
                        "id": "wuxia-jianghu",
                        "label": "武侠江湖风",
                        "desc": "老派胶片武侠、山水大远景、低机位",
                        "prompt": "媒介渲染：真人写实的老派胶片武侠电影，细腻胶片颗粒，画面清晰、反差分明。山水是画面的主角：大远景里人物常只占很小一块，被群山、雾谷、竹林、巨石、屋脊衬得渺小；常用低机位仰拍，让人物立在屋脊、巨石或山脊上，背后是大片天空；前景常有随风摆动的芒草、芦苇或竹竿。"
                  },
                  {
                        "id": "xinzhongshi",
                        "label": "新中式美学风",
                        "desc": "广告级精致、干净画面、东方留白",
                        "prompt": "媒介渲染：真人写实，广告级精致质感，画面干净。"
                  },
                  {
                        "id": "minguo",
                        "label": "民国谍战风",
                        "desc": "厚重电影质感、民国氛围、低饱和",
                        "prompt": "媒介渲染：真人写实电影，质感厚重。"
                  },
                  {
                        "id": "gangfeng",
                        "label": "港风复古风",
                        "desc": "胶片颗粒、霓虹高光、港片怀旧",
                        "prompt": "媒介渲染：真人写实电影，胶片颗粒，高光处带轻微光晕。"
                  },
                  {
                        "id": "niandai",
                        "label": "年代怀旧风",
                        "desc": "胶片质感、暖旧色调、年代记忆",
                        "prompt": "媒介渲染：真人写实，胶片质感。"
                  },
                  {
                        "id": "dushi",
                        "label": "都市精英风",
                        "desc": "干净锐利、商业剧、现代都市",
                        "prompt": "媒介渲染：真人写实，干净锐利的商业剧质感。"
                  },
                  {
                        "id": "minsu",
                        "label": "中式民俗怪谈风",
                        "desc": "阴冷压抑、民俗惊悚、低照度",
                        "prompt": "媒介渲染：真人写实，阴冷压抑的电影质感。"
                  },
                  {
                        "id": "gaomeigan",
                        "label": "高美感风",
                        "desc": "老钱奢华、文人雅集、精致诗意",
                        "prompt": "适用范围：不限年代与题材。现代题材呈现老钱式的低调奢华（大理石、水晶、丝缎、珠宝的室内空间）；古代题材呈现文人雅集式的精致诗意（园林水榭、荷塘回廊、琴棋书画、轻纱华服）。年代与场景按用户描述决定，两者遵守下面同一套质感标准。"
                  },
                  {
                        "id": "wasteland",
                        "label": "末日废土风",
                        "desc": "粗粝颗粒、荒芜废土、低饱和",
                        "prompt": "媒介渲染：真人写实电影，厚重颗粒，画面粗粝。"
                  },
                  {
                        "id": "3d-guoman",
                        "label": "3D国漫风",
                        "desc": "3D CG、风格化角色、动画电影",
                        "prompt": "媒介渲染：3D CG 动画电影渲染，不是真人实拍，也不是真人与 CG 合成。角色是风格化的 3D 动画造型：头身比与五官经过设计和夸张（眼睛偏大、脸部结构简化而圆润、轮廓清晰），皮肤光滑、带柔和的次表面散射，没有真人的毛孔与皮肤纹理；头发成束、有造型感；服装、铠甲、道具与场景的材质细节丰富，环境、毛发与特效可以做得精细逼真，但角色本身始终保持动画造型。"
                  },
                  {
                        "id": "2d-guofeng",
                        "label": "2D国风动画风",
                        "desc": "赛璐珞手绘、平涂色阶、动画场景",
                        "prompt": "媒介渲染：现代 2D 手绘动画电影（赛璐珞式），不是水墨画。线稿清晰干净；角色用平涂加两到三层明暗色阶上色，色彩完整、有体积感；背景是精细的手绘场景，像动画电影的美术设定稿，有纵深、有大量细节，画面铺满，不留大片空白。水墨只能作为局部点缀，用在动作残影、风、烟、水花或转场的笔触效果上；绝对禁止让整个画面变成水墨画、宣纸底、黑白墨色或大面积留白的国画样式（那属于国风经典美术片）。"
                  },
                  {
                        "id": "guofeng-meishu",
                        "label": "国风经典美术片风",
                        "desc": "手绘平涂、粗黑勾线、装饰纹样",
                        "prompt": "媒介渲染：经典中国美术片质感——手绘平涂配装饰性纹样，粗黑勾线；也可取水墨动画（无勾线、墨色晕染）、剪纸动画（剪纸与皮影的平面关节质感）或壁画风（敦煌壁画般的矿物颜料与线描）等变体。"
                  },
                  {
                        "id": "clay",
                        "label": "粘土动画风",
                        "desc": "定格黏土、手作纹理、电影级质感",
                        "prompt": "媒介渲染：电影级定格动画长片的质感，不是儿童黏土手工。角色头部与双手为哑光黏土雕塑，表面带细微的雕刻刀痕与指纹；头发、发髻、眉毛和胡须用黏土雕出一缕缕的纹路；眼睛是有湿润高光的珠状眼球，眼神清晰。服装用真实织物缝制（粗麻、棉布、毛呢），看得见纤维、缝线、毛边、补丁与做旧磨损；道具与布景是按比例缩小的实物微缩模型（真木头、石块、麻绳、粗陶），表面做旧，材质真实。动作带轻微的逐帧顿挫。"
                  }
            ]
      },
      {
            "id": "color",
            "label": "配色",
            "hint": "色彩情绪",
            "icon": "palette",
            "options": [
                  {
                        "id": "dark-green",
                        "label": "暗黑绿色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：暗黑绿色调。主色 #0C1406、#131F0A、#1C3212、#2B5624、#52A65E，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "cool-blue",
                        "label": "清冷蓝色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：清冷蓝色调。主色 #010000、#030301、#050705、#051011、#0D3D46，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "moon-blue",
                        "label": "月光蓝色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：月光蓝色调。主色 #0F1819、#062651、#093B82、#1258A6、#4D89C4，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "warm-gold",
                        "label": "暖阳金色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：暖阳金色调。主色 #2D3F31、#746139、#B0773B、#BD8140、#C98C49，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "desert-orange",
                        "label": "荒漠燃橙色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：荒漠燃橙色调。主色 #411406、#8A290D、#B54015、#DE6424、#EB7830，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "dark-red-night",
                        "label": "暗黑夜幕色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：暗黑夜幕色调。主色 #090400、#200602、#280804、#3F0C08、#641D18，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "pink-purple-dusk",
                        "label": "粉紫暮色色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：粉紫暮色色调。主色 #1F1F2C、#322D41、#5E4961、#946A83、#9A758B，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "warm-sand",
                        "label": "暖沙褐调色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：暖沙褐调色调。主色 #36251D、#9D7D67、#C7AF9B、#DEC2A9、#F3D5B3，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "mono-light",
                        "label": "黑白光影色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：黑白光影色调。主色 #010101、#050505、#090909、#1B1B1B、#828282，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "red-gold",
                        "label": "红金迷醉色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：红金迷醉色调。主色 #150E06、#4C120E、#88211D、#B23D2A、#D78A4D，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "retro-red-green",
                        "label": "复古红绿色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：复古红绿色调。主色 #0C110E、#37150B、#3E200E、#523112、#845526，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "hazy-neon",
                        "label": "朦胧霓虹色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：朦胧霓虹色调。主色 #161A17、#26231C、#2A342C、#314B3E、#42776A，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "macaron",
                        "label": "马卡龙色色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：马卡龙色色调。主色 #384129、#853618、#736453、#BA6F55、#AE7C58，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "red-blue-dream",
                        "label": "红蓝幻境色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：红蓝幻境色调。主色 #140202、#18070C、#1D142C、#6E0009、#103B6B，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "blue-purple-gold",
                        "label": "蓝紫流金色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：蓝紫流金色调。主色 #0B052C、#130958、#251269、#371A7C、#683E48，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "candy",
                        "label": "缤纷糖果色色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：缤纷糖果色色调。主色 #817994、#ACA1B8、#C2CEDB、#EECED1、#EDE4E0，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "orange-teal",
                        "label": "橙青迷境色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：橙青迷境色调。主色 #3A1102、#521102、#5D1705、#5A260D、#5E6A42，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  },
                  {
                        "id": "midnight-teal",
                        "label": "午夜青调色调",
                        "desc": "5 色电影级色板",
                        "prompt": "配色：午夜青调色调。主色 #09131B、#0E1F2C、#152C3A、#244655、#688B98，将这套色彩关系应用到人物服装、环境光线、阴影与整体影调中，保持统一、克制、具有电影感。"
                  }
            ]
      },
      {
            "id": "composition",
            "label": "构图",
            "hint": "镜头结构",
            "icon": "frame",
            "options": [
                  {
                        "id": "thirds",
                        "label": "三分法构图",
                        "desc": "主体落在三分线交点，自然呼吸感",
                        "prompt": "三分法构图，主体落在三分线交点，画面留白自然，经典电影摄影构图"
                  },
                  {
                        "id": "center",
                        "label": "中心对称构图",
                        "desc": "稳定、仪式感、视觉聚焦",
                        "prompt": "中心对称构图，主体位于画面正中，稳定庄重，强视觉聚焦，背景对称展开"
                  },
                  {
                        "id": "diagonal",
                        "label": "对角线构图",
                        "desc": "动势强、画面有张力",
                        "prompt": "对角线构图，主体或引导线沿画面对角线延伸，动势强烈，视觉张力充足"
                  },
                  {
                        "id": "cross",
                        "label": "十字形构图",
                        "desc": "横竖交汇、秩序与稳定",
                        "prompt": "十字形构图，横竖线条在画面中心交汇，秩序感与稳定感强，主体位于交汇处"
                  },
                  {
                        "id": "l-shape",
                        "label": "L 形构图",
                        "desc": "一侧压边、留出呼吸空间",
                        "prompt": "L 形构图，主体与结构沿画面两侧形成 L 形框架，留白集中，画面稳定而有层次"
                  },
                  {
                        "id": "s-curve",
                        "label": "S 形构图",
                        "desc": "曲线引导、优雅流动",
                        "prompt": "S 形构图，利用道路、河流或人物姿态形成 S 形引导线，画面优雅流动，视线自然深入"
                  },
                  {
                        "id": "circle",
                        "label": "圆形构图",
                        "desc": "聚焦中心、完整包容",
                        "prompt": "圆形构图，画面元素围绕圆形结构展开，视觉聚焦中心，构图完整包容"
                  },
                  {
                        "id": "pyramid",
                        "label": "金字塔构图",
                        "desc": "上窄下宽、稳固有力",
                        "prompt": "金字塔构图，主体呈上窄下宽的三角结构，画面稳固有力，视觉重心扎实"
                  },
                  {
                        "id": "radial",
                        "label": "放射线构图",
                        "desc": "视线汇聚、冲击力强",
                        "prompt": "放射线构图，多条线条从中心向外放射，视线汇聚主体，画面冲击力强"
                  },
                  {
                        "id": "golden-spiral",
                        "label": "黄金螺旋构图",
                        "desc": "自然生长、优雅引导",
                        "prompt": "黄金螺旋构图，主体沿黄金螺旋曲线分布，画面自然生长，视线被优雅引导至视觉中心"
                  },
                  {
                        "id": "frame",
                        "label": "框架构图",
                        "desc": "前景成框、层次分明",
                        "prompt": "框架构图，利用门窗、枝叶或建筑结构形成前景框架，突出主体，画面层次分明"
                  },
                  {
                        "id": "horizon",
                        "label": "水平线构图",
                        "desc": "开阔平稳、天地关系清晰",
                        "prompt": "水平线构图，地平线或建筑水平线横贯画面，空间开阔，画面平稳，天地关系清晰"
                  }
            ]
      },
      {
            "id": "rhythm",
            "label": "节奏",
            "hint": "运动与时间",
            "icon": "wave",
            "options": [
                  {
                        "id": "one-take",
                        "label": "一镜到底",
                        "desc": "连续长镜头、空间完整",
                        "prompt": "剪辑逻辑：全程无切断，摄影机跟随、推进、拉远、摇移，无缝串联所有动作；景别变化靠运镜完成。"
                  },
                  {
                        "id": "smooth",
                        "label": "舒缓平稳",
                        "desc": "节奏柔和、呼吸感强",
                        "prompt": "剪辑逻辑：单镜头 3-5 秒，\"全景环境 → 中景主体 → 特写情绪\"顺滑递进。"
                  },
                  {
                        "id": "multi-angle",
                        "label": "多景别交替",
                        "desc": "远景中景特写快速交替",
                        "prompt": "剪辑逻辑：以全景/中景为底，关键节点跳接极近特写，再拉回大景别。"
                  },
                  {
                        "id": "montage",
                        "label": "蒙太奇快切",
                        "desc": "短镜头组接、信息密集",
                        "prompt": "剪辑逻辑：打破线性逻辑，碎片化（0.3-1 秒），远景与近特写不经中景过渡直接碰撞。三段式剪辑：\"慢开端（1.0-1.5s）→ 高频快切组（0.3-0.5s）→ 长镜收尾（0.7-1.5s）\"；解构式多局部特写（面部颤动、手部抓握、肢体受力、道具反馈等多视角）；极高频景别跳跃（全景、特写、仰角、俯拍、POV、前景遮挡高频交替）；强调物理动态与微观生理反馈（\"震颤抖动\"\"肌肉拉扯\"\"青筋暴起\"\"碎石迸射\"等）。"
                  },
                  {
                        "id": "speed-ramp",
                        "label": "升格变速",
                        "desc": "升格慢动作、瞬间加速",
                        "prompt": "剪辑逻辑：快—慢—快。前段以正常或略快的速度推进动作，在高光动作发生的那一刻降为慢动作（升格，约 0.25 倍速，持续 1-2 秒），随后迅速恢复正常速度收尾。须写明慢动作发生在哪个动作、哪个时间点，以及慢动作期间可见的细节（发丝、布料、水滴、尘埃的运动轨迹）。"
                  },
                  {
                        "id": "frame-drag",
                        "label": "抽帧拖影",
                        "desc": "抽帧残影、速度感强",
                        "prompt": "剪辑逻辑：低帧率抽帧的长镜头，人物与光源运动时带残影和拖尾，画面有迷离、恍惚感；镜头数量少，单镜较长。与港风复古风格最搭配。"
                  },
                  {
                        "id": "shot-reverse",
                        "label": "正反交替",
                        "desc": "正反打、视线对切",
                        "prompt": "剪辑逻辑：两人轮流给近景，中间穿插过肩镜头；不限于对话，对视、对峙、无声的情绪交锋同样适用。须遵守 180 度轴线规则：全片摄影机始终在两人连线的同一侧，两人视线方向前后一致（A 看向画右则 B 看向画左）；建立镜头先交代两人的空间关系。"
                  },
                  {
                        "id": "accelerate",
                        "label": "渐进加速",
                        "desc": "镜头递减、紧张升级",
                        "prompt": "剪辑逻辑：镜头越切越短，紧张感一路叠加。单镜时长逐级递减（如 3s → 2s → 1.5s → 1s → 0.5s × 若干），最后一镜可落在一个极短的冲击画面或突然的静止上。适合悬疑与动作戏的高潮。"
                  },
                  {
                        "id": "cross-cut",
                        "label": "交叉剪辑",
                        "desc": "双线交替、汇合于一点",
                        "prompt": "剪辑逻辑：两条线索或两个空间交替出现（A → B → A → B），最后在同一画面或同一事件中汇合。两条线须用可辨认的视觉标记区分（不同空间、不同光线、不同角色），每个空间内部各自保持场景与道具一致。若正文只有一条线索，可把同一事件拆成两个空间或两个人物视角（如等待的人与赶来的人）作为两条线，但不得新增与原意无关的情节。"
                  }
            ]
      },
      {
            "id": "lighting",
            "label": "光效",
            "hint": "光线与氛围",
            "icon": "light",
            "options": [
                  {
                        "id": "blue-backlight",
                        "label": "蓝色逆光",
                        "desc": "冷蓝轮廓、空气感",
                        "prompt": "蓝色逆光光效，冷蓝边缘光勾勒人物轮廓，背景局部补光，戏剧化明暗对比，电影级空气感"
                  },
                  {
                        "id": "cyberpunk",
                        "label": "赛博霓虹",
                        "desc": "粉紫青蓝、湿面反光",
                        "prompt": "赛博朋克霓虹光效，粉紫与青蓝补光，湿面反光，强对比边缘光，夜城氛围"
                  },
                  {
                        "id": "golden-hour",
                        "label": "黄金时刻",
                        "desc": "暖阳侧逆、长阴影",
                        "prompt": "黄金时刻光效，暖阳侧逆光，低角度长阴影，皮肤暖金色高光，柔和空气透视"
                  },
                  {
                        "id": "mysterious",
                        "label": "神秘暗调",
                        "desc": "低调布光、轮廓突出",
                        "prompt": "神秘暗调光效，低调布光，局部轮廓光，深色背景，悬疑氛围"
                  },
                  {
                        "id": "nolan-grey",
                        "label": "诺兰灰调",
                        "desc": "冷灰自然光、硬朗阴影",
                        "prompt": "诺兰式冷灰光效，低饱和自然光，硬朗阴影，现实主义质感"
                  },
                  {
                        "id": "overexposed",
                        "label": "过曝高光",
                        "desc": "高调轻盈、柔光眩光",
                        "prompt": "高调过曝高光，大面积白色高光，柔和眩光，梦幻轻盈氛围"
                  },
                  {
                        "id": "rembrandt",
                        "label": "伦勃朗光",
                        "desc": "单侧主光、三角光",
                        "prompt": "伦勃朗光效，单侧主光在脸颊形成三角光，深色背景，古典油画质感"
                  },
                  {
                        "id": "sunset",
                        "label": "落日金辉",
                        "desc": "暖橙逆光、尘埃光柱",
                        "prompt": "落日金辉光效，暖橙逆光，空气尘埃光柱，柔和耀斑，浪漫氛围"
                  }
            ]
      }
]

    const ASSET_TAGS = [
      { id: 'scene', label: '场景' },
      { id: 'prop', label: '物品' },
      { id: 'storyboard', label: '分镜' },
      { id: 'character', label: '角色' },
      { id: 'other', label: '其他' },
    ]

    const COLOR_STAGE_PALETTES = {
      "dark-green": ["#BFC6BD", "#C4D0C2", "#CFE6D2"],
      "cool-blue": ["#B9BAB9", "#B9BCBC", "#BBC9CB"],
      "moon-blue": ["#BAC8DC", "#BDD0E6", "#CDDEEE"],
      "warm-gold": ["#E9D9C8", "#EDDCCA", "#F0DFCC"],
      "desert-orange": ["#EACABD", "#F6D4C2", "#F9D9C5"],
      "dark-red-night": ["#C3BAB9", "#C9BBBA", "#D4C0BE"],
      "pink-purple-dusk": ["#D2CCD3", "#E1D5DC", "#E3D8DF"],
      "warm-sand": ["#EFE9E3", "#F6EEE7", "#FCF3EA"],
      "mono-light": ["#BABABA", "#BFBFBF", "#DCDCDC"],
      "red-gold": ["#DEC1C0", "#E9C9C3", "#F4DECD"],
      "retro-red-green": ["#C9C1BC", "#CFC5BD", "#DDCFC2"],
      "hazy-neon": ["#C3C6C4", "#C5CDC9", "#CAD9D5"],
      "macaron": ["#D8D4CF", "#ECD7CF", "#E8DAD0"],
      "red-blue-dream": ["#C0BDC4", "#D6B8BA", "#BCC8D6"],
      "blue-purple-gold": ["#C2BDD5", "#C7BFDA", "#D5C9CC"],
      "candy": ["#EEF1F5", "#FAF1F2", "#FAF7F6"],
      "orange-teal": ["#D2BEB9", "#D1C2BB", "#D2D5CA"],
      "midnight-teal": ["#BDC4C8", "#C2CBCF", "#D5DFE2"],
      default: ['#5c8a7b', '#b7d5c8', '#f1f7f3'],
    }

    function withAlpha(hex, alpha) {
      const value = String(hex || '').replace('#', '')
      if (value.length !== 6) return `rgba(92,138,123,${alpha})`
      const r = parseInt(value.slice(0, 2), 16)
      const g = parseInt(value.slice(2, 4), 16)
      const b = parseInt(value.slice(4, 6), 16)
      return `rgba(${r},${g},${b},${alpha})`
    }

    const PROMPT_LIBRARY = [
      {
        id: 'movement',
        label: '镜头运动',
        items: [
          { title: '缓慢推镜', prompt: '镜头从远景缓慢推近至人物半身，轨道平稳，背景逐渐虚化，情绪逐步聚焦。' },
          { title: '环绕展示', prompt: '镜头围绕人物缓慢环绕一周，展示服装与神态，背景光影随之流动。' },
          { title: '低角度跟拍', prompt: '低角度跟随人物向前行走，手持轻微晃动，街道环境从两侧掠过。' },
          { title: '升降俯瞰', prompt: '镜头从人物近景缓缓升起，逐渐俯瞰整个场景，空间关系一览无余。' },
          { title: '快速摇镜', prompt: '镜头快速横摇扫过场景，在主体出现的瞬间急停，形成强烈视觉冲击。' },
          { title: '长焦压缩', prompt: '长焦镜头远距离拍摄，前后景强烈压缩，人物从人群中缓缓走出。' },
        ],
      },
      {
        id: 'light',
        label: '光影氛围',
        items: [
          { title: '黄金时刻', prompt: '黄昏黄金时刻，暖金色侧逆光，发丝轮廓发光，空气中有细微尘埃。' },
          { title: '蓝调时刻', prompt: '日落后蓝调时刻，天空深蓝，城市灯光刚刚亮起，冷调中带一点暖色。' },
          { title: '霓虹夜雨', prompt: '雨夜霓虹街道，湿润地面反射彩色灯光，空气中有薄雾，电影感十足。' },
          { title: '丁达尔光', prompt: '清晨森林，阳光穿过树冠形成清晰丁达尔光束，薄雾弥漫，静谧神圣。' },
          { title: '烛光近景', prompt: '室内只有一支蜡烛照明，暖黄光在人物脸上跳动，背景沉入深黑。' },
          { title: '阴天柔光', prompt: '阴天柔和漫射光，没有硬阴影，肤色细腻自然，低对比高级灰调。' },
        ],
      },
      {
        id: 'action',
        label: '人物动作',
        items: [
          { title: '回眸', prompt: '人物背对镜头缓缓回眸，发丝轻扬，眼神从远处落向镜头。' },
          { title: '撑伞走来', prompt: '人物撑伞从雨幕中走来，脚步踩过积水，伞沿滴水，镜头缓缓后退。' },
          { title: '转身离开', prompt: '人物停顿片刻后转身离开，衣摆划过画面，镜头留在原地目送。' },
          { title: '抬手触碰', prompt: '人物缓缓抬手触碰面前的光或物体，指尖停顿，神情专注。' },
          { title: '奔跑', prompt: '人物穿过人群向前奔跑，镜头侧向跟拍，背景快速后退，情绪急促。' },
          { title: '低头沉思', prompt: '人物低头沉思，睫毛投下细影，呼吸轻微起伏，镜头静静注视。' },
        ],
      },
      {
        id: 'scene',
        label: '场景',
        items: [
          { title: '古镇雨巷', prompt: '青石板铺就的古镇小巷，细雨打湿白墙黛瓦，红灯笼在风中轻晃。' },
          { title: '雪山之巅', prompt: '雪山之巅，狂风卷起雪粒，云海在脚下翻涌，人物站在山脊边缘。' },
          { title: '赛博街道', prompt: '未来都市街道，全息广告牌层叠闪烁，飞行器从楼宇间穿过，人群匆忙。' },
          { title: '海边日落', prompt: '空旷海滩，日落把海面染成金红色，海浪缓慢涌上沙滩，风吹动衣角。' },
          { title: '森林晨雾', prompt: '清晨森林薄雾未散，苔藓覆盖的树根与蕨类植物，露珠在叶尖闪光。' },
          { title: '沙漠孤影', prompt: '无垠沙漠，热浪扭曲远景，人物孤身行走在沙丘脊线上，天空高远。' },
        ],
      },
    ]

    const CAMERA_PROFILES = [
      { id: 'arri_alexa_mini_lf', label: '阿莱 Mini LF', short: 'ARRI Alexa Mini LF', prompt: 'shot on ARRI Alexa Mini LF with ARRI Wide Gamut color science, ALEV III large-format sensor, gorgeous skin-tone rendering, buttery highlight rolloff, industry-standard feature-film look' },
      { id: 'canon_c500_mk2', label: '佳能 C500 Mk II', short: 'Canon C500 Mk II', prompt: 'shot on Canon C500 Mark II with Canon Cinema Gamut, full-frame cinema sensor, warm natural skin tones, premium broadcast and feature-film character' },
      { id: 'sony_venice_2', label: '索尼 Venice 2', short: 'Sony Venice 2', prompt: 'shot on Sony Venice 2 with Sony S-Gamut3.Cine / S-Log3, dual native ISO full-frame cinema sensor, clean shadows, highly refined modern color science' },
      { id: 'red_komodo_6k', label: 'RED 科莫多 6K', short: 'RED Komodo 6K', prompt: 'shot on RED Komodo 6K with RED IPP2 color pipeline, Super35 global-shutter sensor, crisp modern digital detail, clean shadows, crisp action-movie look' },
      { id: 'panavision_dxl2', label: '潘那维申 DXL2', short: 'Panavision DXL2', prompt: 'shot on Panavision DXL2 with Panavision DXL color science, large-format Monstro 8K VV sensor, signature organic highlight rolloff, rich filmic texture, premium modern cinema look' },
      { id: 'blackmagic_ursa_12k', label: '黑魔法 URSA 12K', short: 'Blackmagic URSA 12K', prompt: 'shot on Blackmagic URSA Cine 12K with Blackmagic Generation 5 color science, Super35 12K sensor, rich filmic tones, indie-cinema aesthetic' },
    ]
    const LENS_PROFILES = [
      { id: 'arri_signature_prime', label: '阿莱大师定焦', short: 'ARRI Signature Prime', prompt: 'ARRI Signature Prime lens, large-format coverage, creamy organic bokeh, gentle contrast, smooth highlight rolloff, soft flattering flares' },
      { id: 'cooke_s7i', label: '库克 S7/i', short: 'Cooke S7/i', prompt: 'Cooke S7/i lens, legendary Cooke Look, warm color bias, gentle contrast, soft rounded bokeh, classic flattering skin rendering' },
      { id: 'zeiss_supreme_prime', label: '蔡司至尊定焦', short: 'Zeiss Supreme Prime', prompt: 'Zeiss Supreme Prime lens, neutral modern color, high micro-contrast, sharp yet refined detail, clean bokeh' },
      { id: 'canon_sumire_prime', label: '佳能 Sumire 定焦', short: 'Canon Sumire Prime', prompt: 'Canon Sumire Prime lens, soft organic character, warm gentle color rendering, dreamy rounded bokeh, cinematic softness for portraits' },
      { id: 'anamorphic_cooke', label: 'Cooke 变形宽银幕', short: 'Cooke Anamorphic', prompt: 'Cooke anamorphic lens, oval bokeh, horizontal blue streaks for flares, wide cinematic framing, 2.39:1 anamorphic cinematic feel' },
      { id: 'macro_100mm', label: '100mm 微距', short: 'Macro 100mm', prompt: 'macro 100mm prime lens, extremely shallow depth of field, razor-thin focus plane, smooth creamy bokeh, detail-rich close-up rendering' },
    ]
    const CAMERA_FOCALS = [14, 18, 24, 35, 40, 50, 65, 85, 100, 135, 200]
    const CAMERA_APERTURES = [1.2, 1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16]
    const CAMERA_DEFAULTS = { camera: 'arri_alexa_mini_lf', lens: 'arri_signature_prime', focal: 50, aperture: 4 }

    function cameraFocalPrompt(mm) {
      if (mm <= 16) return `${mm}mm ultra-wide-angle perspective, strong spatial depth, pronounced edge distortion, immersive wide coverage`
      if (mm <= 24) return `${mm}mm wide-angle perspective, exaggerated depth, strong foreground/background separation, environment-forward framing`
      if (mm <= 35) return `${mm}mm slight-wide cinematic perspective, natural environmental context, balanced depth, classic story-telling framing`
      if (mm <= 50) return `${mm}mm standard/normal perspective, close to natural human eye perspective, neutral spatial compression, flattering portrait framing`
      if (mm <= 85) return `${mm}mm short-telephoto portrait perspective, mild background compression, flattering facial rendering, subject isolation`
      if (mm <= 135) return `${mm}mm telephoto perspective, moderate compression, strong subject isolation from background, cinematic close-up`
      return `${mm}mm long-telephoto perspective, strong background compression, highly isolated subject on compressed flat background, powerful dramatic framing`
    }

    function cameraAperturePrompt(f) {
      if (f <= 1.4) return `shot wide open at f/${f}, extremely shallow depth of field, strong creamy bokeh, razor-thin focus plane, dreamy background separation`
      if (f <= 2) return `shot at f/${f}, very shallow depth of field, smooth cinematic bokeh, clear subject-from-background separation`
      if (f <= 2.8) return `shot at f/${f}, shallow depth of field, soft bokeh, natural subject isolation`
      if (f <= 4) return `shot at f/${f}, moderate depth of field, gentle falloff, clean background blur without over-smoothing`
      if (f <= 5.6) return `shot at f/${f}, balanced depth of field, background retains context while subject remains clearly in focus`
      if (f <= 8) return `shot at f/${f}, wide depth of field, environment and subject both sharp, documentary / landscape style`
      return `shot at f/${f}, very wide depth of field, extensive sharpness from foreground to background, wide-open environmental feel`
    }

    function buildCameraPrompt(input) {
      const camera = CAMERA_PROFILES.find((item) => item.id === input.camera) || CAMERA_PROFILES[0]
      const lens = LENS_PROFILES.find((item) => item.id === input.lens) || LENS_PROFILES[0]
      return [
        'Live-action cinematic footage, not a still photograph.',
        camera.prompt + '.',
        lens.prompt + '.',
        cameraFocalPrompt(Number(input.focal) || CAMERA_DEFAULTS.focal) + '.',
        cameraAperturePrompt(Number(input.aperture) || CAMERA_DEFAULTS.aperture) + '.',
        'Keep the camera itself out of the frame; no visible camera body, lens or crew.',
      ].join(' ')
    }

    function focalLabel(mm) {
      if (mm <= 18) return '超广角'
      if (mm <= 24) return '广角'
      if (mm <= 35) return '人文广角'
      if (mm <= 50) return '标准焦段'
      if (mm <= 85) return '中长焦'
      if (mm <= 135) return '长焦'
      return '超长焦'
    }

    function apertureLabel(f) {
      if (f <= 1.4) return '超大光圈'
      if (f <= 2) return '大光圈'
      if (f <= 2.8) return '浅景深'
      if (f <= 4) return '中浅景深'
      if (f <= 5.6) return '均衡景深'
      if (f <= 8) return '深景深'
      return '超深景深'
    }

    function CameraBodyGlyph(props) {
      const variant = Number(props.variant || 0)
      const width = [72, 62, 68, 60, 74, 66][variant % 6]
      return h('svg', { width: 106, height: 72, viewBox: '0 0 120 80', fill: 'none', 'aria-hidden': 'true' },
        h('rect', { x: 8, y: 22, width, height: 38, rx: 6, fill: 'currentColor', opacity: 0.07 }),
        h('rect', { x: 8, y: 22, width, height: 38, rx: 6, stroke: 'currentColor', strokeWidth: 1.8 }),
        h('rect', { x: 28, y: 11, width: 24, height: 11, rx: 2, fill: 'currentColor', opacity: 0.14 }),
        h('rect', { x: width + 2, y: 29, width: 28, height: 23, rx: 3, fill: 'currentColor', opacity: 0.06 }),
        h('rect', { x: width + 2, y: 29, width: 28, height: 23, rx: 3, stroke: 'currentColor', strokeWidth: 1.8 }),
        h('circle', { cx: width + 16, cy: 40.5, r: 7, stroke: 'currentColor', strokeWidth: 1.8 }),
        h('circle', { cx: width + 16, cy: 40.5, r: 3.2, fill: 'currentColor', opacity: 0.5 }),
        h('rect', { x: 15, y: 33, width: 8, height: 16, rx: 1.5, fill: 'currentColor', opacity: 0.22 }),
        h('circle', { cx: 20, cy: 27, r: 2.2, fill: 'currentColor', opacity: 0.35 }),
      )
    }

    function LensGlyph(props) {
      const rings = Number(props.rings || 3)
      return h('svg', { width: 118, height: 54, viewBox: '0 0 130 60', fill: 'none', 'aria-hidden': 'true' },
        h('rect', { x: 10, y: 17, width: 92, height: 26, rx: 5, fill: 'currentColor', opacity: 0.07 }),
        h('rect', { x: 10, y: 17, width: 92, height: 26, rx: 5, stroke: 'currentColor', strokeWidth: 1.8 }),
        Array.from({ length: rings }).map((_, index) => h('rect', {
          key: index,
          x: 20 + index * 17,
          y: 17,
          width: 5,
          height: 26,
          fill: 'currentColor',
          opacity: 0.24,
        })),
        h('circle', { cx: 108, cy: 30, r: 10, fill: 'currentColor', opacity: 0.08 }),
        h('circle', { cx: 108, cy: 30, r: 10, stroke: 'currentColor', strokeWidth: 1.8 }),
        h('circle', { cx: 108, cy: 30, r: 4.8, fill: 'currentColor', opacity: 0.42 }),
      )
    }

    /* ---------------------------------------------------------------- */
    /* Styles                                                            */
    /* ---------------------------------------------------------------- */

    function ensureStyles() {
      if (typeof document === 'undefined') return
      const existing = document.getElementById(STYLE_ID)
      if (existing) existing.remove()
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = `
.vs-page {
  height: 100%; overflow: hidden; box-sizing: border-box;
  display: flex; flex-direction: column;
  padding: calc(var(--dsh-frame-top-clearance, 0px) + 18px) 32px 22px;
  color: var(--dsw-alias-label-primary);
  background:
    radial-gradient(1100px 420px at 8% -12%, color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent), transparent 60%),
    radial-gradient(900px 380px at 100% 0%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent), transparent 62%),
    var(--dsw-alias-bg-base);
}
.vs-page *, .vs-page *::before, .vs-page *::after { box-sizing: border-box; }
.vs-page[data-studio-theme="mist"] {
  color-scheme: light;
  --dsw-alias-bg-base:#f2f6f4; --dsw-alias-bg-layer-1:#fbfdfc; --dsw-alias-bg-layer-2:#eaf1ee; --dsw-alias-bg-layer-3:#dee9e4; --dsw-alias-bg-overlay:#fbfdfc;
  --dsw-alias-border-l1:#d8e3de; --dsw-alias-border-l2:#c6d6cf; --dsw-alias-border-l3:#b4c9c1;
  --dsw-alias-label-primary:#24312c; --dsw-alias-label-secondary:#586b63; --dsw-alias-label-tertiary:#7c8f87;
  --dsw-alias-state-idle-primary:#8ea19a; --dsw-alias-brand-primary:#5c8a7b; --dsw-alias-state-success-primary:#4d876c;
  --dsw-alias-state-warn-primary:#bd8a4e; --dsw-alias-state-error-primary:#b45b53; --dsw-alias-state-business-primary:#5c8a7b; --dsw-alias-state-business-tertiary:#dcebe5;
}
.vs-page[data-studio-theme="cream"] {
  color-scheme: light;
  --dsw-alias-bg-base:#faf7f1; --dsw-alias-bg-layer-1:#fffdf8; --dsw-alias-bg-layer-2:#f3ece1; --dsw-alias-bg-layer-3:#eadfce; --dsw-alias-bg-overlay:#fffdf8;
  --dsw-alias-border-l1:#e6dac9; --dsw-alias-border-l2:#d8c8b1; --dsw-alias-border-l3:#c9b79d;
  --dsw-alias-label-primary:#3a3126; --dsw-alias-label-secondary:#6f6354; --dsw-alias-label-tertiary:#948674;
  --dsw-alias-state-idle-primary:#a89a86; --dsw-alias-brand-primary:#a97c54; --dsw-alias-state-success-primary:#5f8259;
  --dsw-alias-state-warn-primary:#c08b3f; --dsw-alias-state-error-primary:#b45a48; --dsw-alias-state-business-primary:#a97c54; --dsw-alias-state-business-tertiary:#f1e2ce;
}
.vs-page[data-studio-theme="haze"] {
  color-scheme: light;
  --dsw-alias-bg-base:#f3f6fa; --dsw-alias-bg-layer-1:#fcfdff; --dsw-alias-bg-layer-2:#eaeff7; --dsw-alias-bg-layer-3:#dfe7f1; --dsw-alias-bg-overlay:#fcfdff;
  --dsw-alias-border-l1:#d6dfe9; --dsw-alias-border-l2:#c5d2e0; --dsw-alias-border-l3:#b3c4d6;
  --dsw-alias-label-primary:#28323f; --dsw-alias-label-secondary:#5b6878; --dsw-alias-label-tertiary:#7f8c9c;
  --dsw-alias-state-idle-primary:#91a0b1; --dsw-alias-brand-primary:#5f7fa5; --dsw-alias-state-success-primary:#4f7f74;
  --dsw-alias-state-warn-primary:#b5864a; --dsw-alias-state-error-primary:#b25b57; --dsw-alias-state-business-primary:#5f7fa5; --dsw-alias-state-business-tertiary:#e1e9f5;
}
.vs-page[data-studio-theme="lilac"] {
  color-scheme: light;
  --dsw-alias-bg-base:#f8f5f8; --dsw-alias-bg-layer-1:#fefcff; --dsw-alias-bg-layer-2:#f2ebf3; --dsw-alias-bg-layer-3:#eadfec; --dsw-alias-bg-overlay:#fefcff;
  --dsw-alias-border-l1:#e3d7e5; --dsw-alias-border-l2:#d3c3d6; --dsw-alias-border-l3:#c2afc7;
  --dsw-alias-label-primary:#382f3d; --dsw-alias-label-secondary:#6b5f70; --dsw-alias-label-tertiary:#8f8194;
  --dsw-alias-state-idle-primary:#a294a8; --dsw-alias-brand-primary:#8a6f99; --dsw-alias-state-success-primary:#5c8272;
  --dsw-alias-state-warn-primary:#b88850; --dsw-alias-state-error-primary:#b45d5f; --dsw-alias-state-business-primary:#8a6f99; --dsw-alias-state-business-tertiary:#efe3f2;
}
.vs-page[data-studio-night="true"] {
  color-scheme: dark;
  --dsw-alias-bg-base:#0d1210; --dsw-alias-bg-layer-1:#131917; --dsw-alias-bg-layer-2:#1a2320; --dsw-alias-bg-layer-3:#23302a; --dsw-alias-bg-overlay:#131917;
  --dsw-alias-border-l1:#26322d; --dsw-alias-border-l2:#34443c; --dsw-alias-border-l3:#465a50;
  --dsw-alias-label-primary:#e8f0ec; --dsw-alias-label-secondary:#a4b5ac; --dsw-alias-label-tertiary:#7c8e84;
  --dsw-alias-state-idle-primary:#6f8379; --dsw-alias-brand-primary:#79b49e; --dsw-alias-state-success-primary:#69b18d;
  --dsw-alias-state-warn-primary:#d2a260; --dsw-alias-state-error-primary:#e08384; --dsw-alias-state-business-primary:#79b49e; --dsw-alias-state-business-tertiary:#22352e;
}
.vs-shell { width:100%; max-width:1280px; margin:0 auto; flex:1 1 auto; display:flex; flex-direction:column; min-height:0; }
.vs-head { display:grid; grid-template-columns:minmax(300px,420px) minmax(0,1fr); column-gap:20px; align-items:center; flex:none; }
.vs-head-main { display:flex; align-items:center; gap:12px; min-width:0; }
.vs-logo {
  width:42px; height:42px; border-radius:13px; flex:none; display:grid; place-items:center;
  color:var(--dsw-alias-label-primary);
  background-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-bg-layer-2));
  background-image:linear-gradient(145deg, rgba(255,255,255,.5), rgba(255,255,255,.05) 55%, rgba(255,255,255,.2));
  border:1px solid color-mix(in srgb, #fff 45%, var(--dsw-alias-border-l1));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 5px 18px color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent);
}
.vs-eyebrow { font-size:10.5px; letter-spacing:.16em; font-weight:700; color:var(--dsw-alias-label-secondary); margin:0 0 5px; }
.vs-version-row { display:flex; align-items:center; gap:8px; margin:0 0 5px; }
.vs-version-row .vs-eyebrow { margin:0; }
.vs-update-inline {
  appearance:none; border:1px solid var(--dsw-alias-border-l1); background:transparent; color:var(--dsw-alias-label-secondary);
  border-radius:999px; height:21px; padding:0 9px; font:inherit; font-size:10px; font-weight:650; letter-spacing:.02em;
  display:inline-flex; align-items:center; gap:4px; cursor:pointer; white-space:nowrap;
  transition:background .15s ease, border-color .15s ease, color .15s ease, opacity .15s ease;
}
.vs-update-inline:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); border-color:var(--dsw-alias-border-l2); color:var(--dsw-alias-label-primary); }
.vs-update-inline:disabled { opacity:.55; cursor:default; }
.vs-update-inline.is-ready { color:var(--dsw-alias-brand-primary); border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); }
.vs-update-inline.is-error { color:var(--dsw-alias-state-error-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, var(--dsw-alias-border-l1)); }
.vs-alias-list { display:flex; flex-direction:column; gap:6px; max-height:220px; overflow:auto; padding-right:2px; }
.vs-alias-row { display:grid; grid-template-columns:minmax(0,1fr) 180px; gap:8px; align-items:center; }
.vs-alias-id { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:11px; color:var(--dsw-alias-label-secondary); font-family:ui-monospace, SFMono-Regular, Consolas, monospace; }
.vs-alias-input { height:30px; font-size:12px; }
@media (max-width:720px) { .vs-alias-row { grid-template-columns:1fr; gap:3px; } }
.vs-title { margin:0; font-size:24px; line-height:1.2; font-weight:660; letter-spacing:-.02em; }
.vs-sub { margin:6px 0 0; font-size:13px; line-height:1.55; color:var(--dsw-alias-label-secondary); }
.vs-head-right { display:flex; align-items:center; justify-content:space-between; gap:8px; min-width:0; }
.vs-head-actions { display:flex; align-items:center; gap:8px; flex:none; margin-left:auto; }
.vs-providers {
  min-width:0; display:flex; align-items:center; justify-content:flex-start; gap:2px; padding:3px 6px; flex:0 1 auto;
  background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l1); border-radius:12px;
}
.vs-provider {
  display:inline-flex; align-items:center; gap:6px; height:30px; padding:0 9px;
  border:1px solid transparent; border-radius:8px; background:transparent;
  font:inherit; font-size:12px; font-weight:600; color:var(--dsw-alias-label-secondary); white-space:nowrap; cursor:pointer;
  transition:background .15s ease, color .15s ease, border-color .15s ease, box-shadow .15s ease;
}
.vs-provider:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.vs-provider.active { background:var(--dsw-alias-bg-base); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); box-shadow:0 1px 2px rgba(0,0,0,.08); }
.vs-provider-dot { width:6px; height:6px; border-radius:50%; background:var(--dsw-alias-state-success-primary); box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%, transparent); }
.vs-provider-dot.ok { background:var(--dsw-alias-state-success-primary); box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%, transparent); }
.vs-provider-empty {
  display:inline-flex; align-items:center; gap:7px; height:38px; padding:0 13px;
  border:1px dashed var(--dsw-alias-border-l1); border-radius:12px; color:var(--dsw-alias-label-secondary);
  font-size:11.5px; white-space:nowrap;
}
.vs-provider-empty-dot { width:7px; height:7px; border-radius:50%; background:var(--dsw-alias-state-warn-primary); }
.vs-provider .vs-provider-key { font-size:10.5px; color:var(--dsw-alias-label-tertiary); font-weight:500; }
.vs-btn {
  appearance:none; border:1px solid transparent; border-radius:9px; height:34px; padding:0 14px;
  font:inherit; font-size:12.5px; font-weight:600; display:inline-flex; align-items:center; justify-content:center; gap:7px;
  cursor:pointer; white-space:nowrap; transition:background .15s ease, border-color .15s ease, filter .15s ease, opacity .15s ease;
}
.vs-btn:disabled { cursor:default; opacity:.52; }
.vs-btn-primary { background:var(--dsw-alias-brand-primary); color:#fff; }
.vs-btn-primary:hover:not(:disabled) { filter:brightness(.94); }
.vs-btn-ghost { background:var(--dsw-alias-bg-layer-1); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); }
.vs-btn-ghost:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); border-color:var(--dsw-alias-border-l2); }
.vs-btn-quiet { background:transparent; color:var(--dsw-alias-label-secondary); padding:0 8px; }
.vs-btn-quiet:hover:not(:disabled) { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-2); }
.vs-btn-sm { height:30px; padding:0 10px; font-size:11.5px; border-radius:8px; }
.vs-header-btn { height:38px; padding:0 14px; border-radius:12px; }
.vs-grid { margin-top:16px; flex:1 1 auto; min-height:0; display:grid; grid-template-columns:minmax(330px,400px) minmax(0,1fr); gap:18px; align-items:stretch; }
.vs-card {
  background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l1); border-radius:16px;
  min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden;
}
.vs-card-head { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:16px 18px 12px; flex:none; }
.vs-card-title { margin:0; font-size:13.5px; font-weight:650; display:flex; align-items:center; gap:7px; }
.vs-card-title svg { opacity:.72; }
.vs-card-hint { font-size:11.5px; color:var(--dsw-alias-label-secondary); }
.vs-left-scroll { flex:1 1 auto; min-height:0; overflow:auto; padding:0 18px 16px; }
.vs-left-scroll::-webkit-scrollbar, .vs-right-scroll::-webkit-scrollbar { width:8px; height:8px; }
.vs-left-scroll::-webkit-scrollbar-thumb, .vs-right-scroll::-webkit-scrollbar-thumb { background:var(--dsw-alias-border-l2); border-radius:8px; }
.vs-section { margin-bottom:15px; }
.vs-section:last-child { margin-bottom:0; }
.vs-label { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; font-size:12px; font-weight:600; color:var(--dsw-alias-label-secondary); }
.vs-count { font-variant-numeric:tabular-nums; font-weight:500; color:var(--dsw-alias-label-tertiary); }
.vs-modebar { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; padding:4px; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-base); }
.vs-mode {
  appearance:none; border:1px solid transparent; border-radius:9px; background:transparent; color:var(--dsw-alias-label-secondary);
  padding:8px 6px; font:inherit; cursor:pointer; text-align:center; transition:background .15s ease, border-color .15s ease, color .15s ease;
}
.vs-mode strong { display:block; font-size:12px; font-weight:650; color:inherit; }
.vs-mode span { display:block; margin-top:2px; font-size:10.5px; color:var(--dsw-alias-label-tertiary); }
.vs-mode:hover { background:var(--dsw-alias-bg-layer-2); }
.vs-mode.active { background:var(--dsw-alias-bg-layer-1); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); box-shadow:0 1px 2px rgba(0,0,0,.07); }
.vs-mode.active span { color:var(--dsw-alias-brand-primary); }
.vs-ref-actions { display:flex; align-items:center; gap:6px; }
.vs-ref-grid { display:flex; gap:7px; flex-wrap:wrap; }
.vs-ref-slot {
  position:relative; width:74px; height:74px; border-radius:10px; border:1px dashed var(--dsw-alias-border-l2);
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 80%, var(--dsw-alias-bg-layer-2));
  display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px;
  color:var(--dsw-alias-label-tertiary); font-size:9.5px; cursor:pointer; overflow:hidden; flex:none;
  transition:border-color .15s ease, background .15s ease;
}
.vs-ref-slot:hover { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
.vs-ref-slot.filled { border-style:solid; border-color:var(--dsw-alias-border-l1); padding:0; }
.vs-ref-slot.filled img { width:100%; height:100%; object-fit:cover; display:block; }
.vs-ref-slot.filled .vs-ref-media-icon { width:100%; height:100%; display:grid; place-items:center; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); }
.vs-ref-badge {
  position:absolute; left:4px; top:4px; z-index:2; padding:1px 5px; border-radius:5px;
  background:rgba(8,10,12,.66); color:#fff; font-size:8.5px; line-height:1.5; pointer-events:none;
}
.vs-ref-flag {
  position:absolute; right:4px; bottom:4px; z-index:2; padding:1px 5px; border-radius:5px;
  background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 92%, #000); color:#fff; font-size:8px; line-height:1.5; pointer-events:none;
}
.vs-ref-remove {
  position:absolute; right:3px; top:3px; z-index:3; width:17px; height:17px; padding:0; border:0; border-radius:50%;
  display:grid; place-items:center; background:rgba(0,0,0,.6); color:#fff; cursor:pointer; opacity:0; transition:opacity .15s ease;
}
.vs-ref-slot:hover .vs-ref-remove { opacity:1; }
.vs-ref-empty { display:flex; flex-direction:column; align-items:center; gap:3px; padding:0 4px; text-align:center; line-height:1.35; }
.vs-ref-empty strong { font-size:10px; font-weight:600; color:var(--dsw-alias-label-secondary); }
.vs-textarea-wrap { position:relative; }
.vs-textarea {
  width:100%; min-height:132px; padding:12px 13px; font:inherit; font-size:13.5px; line-height:1.68;
  color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l1);
  border-radius:11px; outline:none; resize:none; transition:border-color .15s ease, box-shadow .15s ease;
}
.vs-textarea:focus, .vs-input:focus, .vs-select:focus { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }
.vs-textarea::placeholder, .vs-input::placeholder { color:var(--dsw-alias-state-idle-primary); }
.vs-prompt-tools { display:flex; align-items:center; gap:6px; margin-top:7px; flex-wrap:wrap; }
.vs-tool-chip {
  appearance:none; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary);
  height:27px; padding:0 9px; border-radius:7px; font:inherit; font-size:10.5px; font-weight:600; display:inline-flex; align-items:center; gap:5px; cursor:pointer;
}
.vs-tool-chip:hover { color:var(--dsw-alias-label-primary); border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.vs-mention {
  position:absolute; left:12px; top:38px; z-index:40; width:260px; max-width:calc(100% - 24px); max-height:200px; overflow:auto; padding:4px;
  border:1px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-layer-1); box-shadow:0 16px 40px rgba(0,0,0,.22);
}
.vs-mention-label { min-width:0; display:flex; flex-direction:column; gap:1px; overflow:hidden; }
.vs-mention-label strong { font-size:11.5px; font-weight:600; }
.vs-mention-sub { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-tertiary); font-size:9.5px; }
.vs-mention-item { display:flex; align-items:center; gap:8px; width:100%; padding:6px 8px; border:0; border-radius:7px; background:transparent; color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; text-align:left; cursor:pointer; }
.vs-mention-item:hover, .vs-mention-item.active { background:var(--dsw-alias-bg-layer-2); }
.vs-mention-thumb { width:24px; height:24px; flex:none; border-radius:6px; overflow:hidden; background:var(--dsw-alias-bg-layer-3); display:grid; place-items:center; font-size:10px; color:var(--dsw-alias-label-secondary); }
.vs-mention-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
.vs-mention-type { margin-left:auto; font-size:9.5px; color:var(--dsw-alias-label-tertiary); }
.vs-field { margin-bottom:10px; }
.vs-input, .vs-select {
  width:100%; height:36px; padding:0 10px; font:inherit; font-size:12.5px; color:var(--dsw-alias-label-primary);
  background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; outline:none;
}
.vs-select {
  appearance:none; cursor:pointer; padding-right:28px;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='%238a94a6' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m2.8 4.6 3.2 3.2 3.2-3.2'/%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:right 9px center;
}
.vs-fields3 { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
.vs-field .vs-select { height:34px; }
.vs-field .vs-label { font-size:10.5px; margin-bottom:5px; }
.vs-advanced { display:flex; align-items:center; gap:14px; margin-top:2px; flex-wrap:wrap; }
.vs-check { display:inline-flex; align-items:center; gap:5px; font-size:11.5px; color:var(--dsw-alias-label-secondary); cursor:pointer; user-select:none; }
.vs-check input { accent-color:var(--dsw-alias-brand-primary); width:13px; height:13px; }
.vs-generate { margin-top:14px; flex:none; }
.vs-generate .vs-btn-primary { width:100%; height:44px; font-size:13.5px; letter-spacing:.01em; border-radius:11px; }
.vs-generate-hint { margin-top:7px; text-align:center; font-size:10.5px; color:var(--dsw-alias-label-tertiary); line-height:1.45; }
.vs-right-scroll { flex:1 1 auto; min-height:0; overflow:hidden; display:flex; flex-direction:column; padding:0 18px 16px; }
.vs-stage {
  position:relative; width:100%; flex:1 1 auto; min-height:280px; max-height:none;
  border:1px solid var(--dsw-alias-border-l1); border-radius:13px; overflow:hidden;
  background:
    radial-gradient(80% 100% at 50% 0%, color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent), transparent 70%),
    linear-gradient(180deg, #101514 0%, #0a0d0c 100%);
  display:flex; align-items:center; justify-content:center;
}
.vs-stage.is-light { background:linear-gradient(180deg, var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-base)); }
.vs-dotfield {
  position:absolute; inset:0; opacity:.5;
  background-image:radial-gradient(rgba(255,255,255,.09) .7px, transparent .7px);
  background-size:14px 14px;
  mask-image:radial-gradient(ellipse at center, #000 40%, transparent 78%);
  -webkit-mask-image:radial-gradient(ellipse at center, #000 40%, transparent 78%);
}
.vs-stage.is-light .vs-dotfield { background-image:radial-gradient(rgba(0,0,0,.08) .7px, transparent .7px); }
.vs-stage-empty { position:relative; z-index:2; max-width:400px; margin:auto; padding:28px 20px; text-align:center; color:var(--dsw-alias-label-secondary); }
.vs-stage-empty-icon { width:54px; height:54px; margin:0 auto 16px; border-radius:16px; display:grid; place-items:center; color:var(--dsw-alias-brand-primary); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1)); background:linear-gradient(145deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1)); box-shadow:0 8px 24px color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
.vs-stage-empty strong { display:block; font-size:15px; font-weight:650; margin-bottom:6px; letter-spacing:.01em; }
.vs-stage-empty span { display:block; font-size:12.5px; line-height:1.7; color:var(--dsw-alias-label-tertiary); }
.vs-stage-empty-tags { display:flex; align-items:center; justify-content:center; gap:6px; margin-top:14px; flex-wrap:wrap; }
.vs-stage-empty-tag { padding:3px 8px; border-radius:999px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-tertiary); font-size:10.5px; line-height:1.4; }
.vs-stage video { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; background:#000; }
.vs-stage-busy { position:relative; z-index:2; width:min(360px,82%); text-align:center; color:#dce8e2; }
.vs-stage-busy .vs-spinner {
  width:46px; height:46px; margin:0 auto 14px; border-radius:50%;
  border:2px solid rgba(255,255,255,.12); border-top-color:var(--dsw-alias-brand-primary);
  animation:vs-spin 1.1s linear infinite;
}
@keyframes vs-spin { to { transform:rotate(360deg); } }
.vs-stage-busy strong { display:block; font-size:13px; font-weight:600; }
.vs-stage-busy span { display:block; margin-top:5px; font-size:11px; color:rgba(255,255,255,.55); }
.vs-busy-bar { margin-top:14px; height:3px; border-radius:3px; background:rgba(255,255,255,.1); overflow:hidden; }
.vs-busy-bar i { display:block; width:36%; height:100%; border-radius:3px; background:var(--dsw-alias-brand-primary); animation:vs-slide 1.6s ease-in-out infinite; }
@keyframes vs-slide { 0% { transform:translateX(-100%); } 100% { transform:translateX(320%); } }
.vs-stage-error { position:relative; z-index:2; max-width:80%; text-align:center; color:#ffd9d7; }
.vs-stage-error strong { display:block; font-size:13px; margin-bottom:6px; }
.vs-stage-error span { display:block; font-size:11px; line-height:1.55; color:rgba(255,255,255,.6); }
.vs-stage-corner { position:absolute; z-index:4; right:10px; bottom:10px; display:flex; gap:6px; }
.vs-stage-top-actions { position:absolute; z-index:4; right:10px; top:10px; display:flex; gap:6px; }
.vs-stage-corner .vs-btn, .vs-stage-top-actions .vs-btn { background:rgba(8,10,10,.62); border-color:rgba(255,255,255,.16); color:#fff; backdrop-filter:blur(8px); }
.vs-meta { display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin:9px 1px 0; font-size:10.5px; color:var(--dsw-alias-label-tertiary); }
.vs-meta b { font-weight:600; color:var(--dsw-alias-label-secondary); }
.vs-meta-dot { width:3px; height:3px; border-radius:50%; background:var(--dsw-alias-border-l3); }
.vs-status { display:inline-flex; align-items:center; gap:5px; height:22px; padding:0 8px; border-radius:999px; font-size:10px; font-weight:600; border:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-base); }
.vs-status i { width:5px; height:5px; border-radius:50%; background:var(--dsw-alias-state-idle-primary); }
.vs-status.running i { background:var(--dsw-alias-state-business-primary); animation:vs-pulse 1.2s ease-in-out infinite; }
.vs-status.succeeded i { background:var(--dsw-alias-state-success-primary); }
.vs-status.failed i, .vs-status.unknown i { background:var(--dsw-alias-state-error-primary); }
@keyframes vs-pulse { 0%,100% { opacity:1; } 50% { opacity:.35; } }
.vs-preset-block { margin-top:13px; flex:none; }
.vs-preset-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; }
.vs-preset-head .vs-label { margin:0; }
.vs-preset-row { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:7px; }
.vs-preset-btn {
  appearance:none; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary);
  border-radius:11px; padding:9px 8px; min-width:0; display:flex; align-items:center; gap:8px; font:inherit; cursor:pointer;
  transition:border-color .15s ease, background .15s ease, box-shadow .15s ease;
}
.vs-preset-btn:hover { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.vs-preset-btn.active { border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 58%, var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-base)); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%, transparent); }
.vs-preset-ico { width:30px; height:30px; flex:none; border-radius:8px; display:grid; place-items:center; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-brand-primary); }
.vs-preset-text { min-width:0; text-align:left; }
.vs-preset-text strong { display:block; font-size:11.5px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-preset-text span { display:block; margin-top:1px; font-size:9.5px; color:var(--dsw-alias-label-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-preset-summary { margin-top:6px; font-size:10.5px; line-height:1.45; color:var(--dsw-alias-label-tertiary); min-height:15px; }
.vs-preset-summary b { color:var(--dsw-alias-label-secondary); font-weight:600; }
.vs-history { margin-top:14px; flex:none; }
.vs-history-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:7px; }
.vs-history-list { display:flex; gap:7px; overflow-x:auto; padding-bottom:2px; }
.vs-history-item {
  position:relative; flex:0 0 112px; height:auto; min-height:0; border-radius:9px; border:1px solid var(--dsw-alias-border-l1);
  background:linear-gradient(135deg, var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-base)); color:var(--dsw-alias-label-secondary);
  padding:0; text-align:left; font:inherit; cursor:pointer; overflow:hidden; display:flex; flex-direction:column;
}
.vs-history-item:hover { border-color:var(--dsw-alias-border-l2); }
.vs-history-item.active { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 12%, transparent); }
.vs-history-thumb { position:relative; width:100%; aspect-ratio:16/9; background:linear-gradient(135deg, var(--dsw-alias-bg-layer-3), var(--dsw-alias-bg-layer-1)); overflow:hidden; display:flex; align-items:center; justify-content:center; color:var(--dsw-alias-label-tertiary); }
.vs-history-thumb video, .vs-history-thumb img { width:100%; height:100%; object-fit:cover; display:block; pointer-events:none; }
.vs-history-thumb-fallback { display:flex; align-items:center; justify-content:center; width:100%; height:100%; }
.vs-history-body { min-width:0; padding:6px 8px 7px; flex:1 1 auto; }
.vs-history-item .vs-history-prompt { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; font-size:10.5px; line-height:1.4; }
.vs-history-item .vs-history-state { position:absolute; left:5px; top:5px; width:6px; height:6px; border-radius:50%; background:var(--dsw-alias-state-idle-primary); box-shadow:0 0 0 1px var(--dsw-alias-bg-base); }
.vs-history-item .vs-history-state.succeeded { background:var(--dsw-alias-state-success-primary); }
.vs-history-item .vs-history-state.failed, .vs-history-item .vs-history-state.unknown { background:var(--dsw-alias-state-error-primary); }
.vs-history-item .vs-history-state.running { background:var(--dsw-alias-state-business-primary); }
.vs-history-delete { position:absolute; right:4px; top:4px; z-index:3; width:20px; height:20px; padding:0; border:0; border-radius:50%; display:grid; place-items:center; color:#fff; background:rgba(8,10,12,.58); cursor:pointer; opacity:0; pointer-events:none; transform:scale(.8); transition:opacity .14s ease, background .14s ease, transform .14s ease; }
.vs-history-item:hover .vs-history-delete, .vs-history-item:focus-within .vs-history-delete { opacity:1; pointer-events:auto; transform:scale(1); }
.vs-history-delete:hover { background:var(--dsw-alias-state-error-primary); }
.vs-history-delete:disabled { opacity:.45; cursor:wait; }
.vs-history-empty { font-size:11px; color:var(--dsw-alias-label-tertiary); padding:8px 0; }

/* Modals */
.vs-overlay { position:fixed; inset:0; z-index:1200; display:flex; align-items:center; justify-content:center; padding:24px; background:rgba(8,10,12,.46); backdrop-filter:blur(3px); }
.vs-modal {
  width:min(900px,calc(100vw - 40px)); max-height:calc(100vh - 60px); display:flex; flex-direction:column;
  background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l2); border-radius:16px;
  box-shadow:0 30px 90px rgba(0,0,0,.36); color:var(--dsw-alias-label-primary); overflow:hidden;
}
.vs-modal.narrow { width:min(560px,calc(100vw - 40px)); }
.vs-modal.wide { width:min(1020px,calc(100vw - 40px)); }
.vs-modal-head { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; padding:16px 20px 12px; flex:none; border-bottom:1px solid var(--dsw-alias-border-l1); }
.vs-modal-title { margin:0; font-size:15px; font-weight:660; }
.vs-modal-sub { margin:4px 0 0; font-size:11.5px; line-height:1.5; color:var(--dsw-alias-label-secondary); }
.vs-modal-body { padding:16px 20px; overflow:auto; min-height:0; flex:1 1 auto; }
.vs-modal-foot { display:flex; align-items:center; justify-content:flex-end; gap:8px; padding:12px 20px; border-top:1px solid var(--dsw-alias-border-l1); flex:none; }
.vs-close { appearance:none; border:0; background:transparent; color:var(--dsw-alias-label-secondary); width:30px; height:30px; border-radius:8px; display:grid; place-items:center; cursor:pointer; }
.vs-close:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.vs-tabs { display:flex; gap:4px; padding:3px; background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; flex-wrap:wrap; }
.vs-tab { appearance:none; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary); padding:5px 11px; border-radius:6px; font:inherit; font-size:11px; font-weight:600; cursor:pointer; }
.vs-tab.active { background:var(--dsw-alias-bg-layer-1); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); }
.vs-tab:disabled { opacity:.45; cursor:default; }
.vs-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.vs-form-grid .full { grid-column:1 / -1; }
.vs-note { padding:9px 11px; border-radius:9px; font-size:11px; line-height:1.55; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); }
.vs-note.warn { border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 34%, var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-base)); }
.vs-note.error { border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-base)); color:var(--dsw-alias-state-error-primary); }
.vs-note.ok { border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 34%, var(--dsw-alias-border-l1)); background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-base)); color:var(--dsw-alias-state-success-primary); }
.vs-theme-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:8px; }
.vs-theme-option { display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:8px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; font-size:11px; cursor:pointer; }
.vs-theme-option.active { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 13%, transparent); }
.vs-theme-swatches { display:flex; gap:3px; }
.vs-theme-swatch { width:13px; height:13px; border-radius:4px; border:1px solid rgba(0,0,0,.06); }
.vs-asset-toolbar { display:flex; align-items:center; gap:8px; margin-bottom:12px; flex-wrap:wrap; }
.vs-asset-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(126px,1fr)); gap:9px; }
.vs-asset-card { position:relative; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; overflow:hidden; background:var(--dsw-alias-bg-base); cursor:pointer; }
.vs-asset-card:hover { border-color:var(--dsw-alias-border-l2); }
.vs-asset-card.selected { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 13%, transparent); }
.vs-asset-thumb { width:100%; aspect-ratio:16/10; background:var(--dsw-alias-bg-layer-2); display:grid; place-items:center; color:var(--dsw-alias-label-tertiary); overflow:hidden; }
.vs-asset-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
.vs-asset-meta { padding:6px 7px; }
.vs-asset-name { font-size:11.5px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-asset-sub { display:flex; align-items:center; gap:5px; margin-top:2px; font-size:10px; color:var(--dsw-alias-label-tertiary); }
.vs-asset-badge { padding:1px 4px; border-radius:4px; background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%, var(--dsw-alias-bg-layer-2)); color:var(--dsw-alias-state-warn-primary); font-size:9px; }
.vs-asset-badge.ok { background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 14%, var(--dsw-alias-bg-layer-2)); color:var(--dsw-alias-state-success-primary); }
.vs-asset-card-actions { position:absolute; right:4px; top:4px; display:flex; gap:3px; }
.vs-icon-btn { width:22px; height:22px; border:0; border-radius:6px; background:rgba(8,10,12,.6); color:#fff; display:grid; place-items:center; cursor:pointer; }
.vs-icon-btn:hover { background:rgba(8,10,12,.8); }
.vs-preset-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:9px; }
.vs-preset-card { text-align:left; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; background:var(--dsw-alias-bg-base); padding:12px; color:var(--dsw-alias-label-primary); font:inherit; cursor:pointer; }
.vs-preset-card:hover { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.vs-preset-card.active { border-color:var(--dsw-alias-brand-primary); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-base)); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 11%, transparent); }
.vs-preset-card strong { display:block; font-size:12px; font-weight:650; }
.vs-preset-card p { margin:4px 0 0; font-size:10.5px; line-height:1.5; color:var(--dsw-alias-label-secondary); }
.vs-preset-card .vs-preset-tag { display:inline-block; margin-top:7px; font-size:9px; color:var(--dsw-alias-label-tertiary); }
.vs-prompt-layout { display:grid; grid-template-columns:150px minmax(0,1fr); gap:14px; min-height:300px; }
.vs-prompt-cats { display:flex; flex-direction:column; gap:4px; }
.vs-prompt-cat { appearance:none; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary); text-align:left; padding:7px 10px; border-radius:8px; font:inherit; font-size:11.5px; cursor:pointer; }
.vs-prompt-cat:hover { background:var(--dsw-alias-bg-layer-2); }
.vs-prompt-cat.active { background:var(--dsw-alias-bg-layer-2); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); font-weight:600; }
.vs-prompt-items { display:grid; grid-template-columns:1fr 1fr; gap:8px; align-content:start; }
.vs-prompt-item { border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-base); padding:11px; }
.vs-prompt-item strong { display:block; font-size:11.5px; }
.vs-prompt-item p { margin:4px 0 8px; font-size:10.5px; line-height:1.55; color:var(--dsw-alias-label-secondary); }
.vs-prompt-item .vs-btn { height:24px; padding:0 7px; font-size:10px; border-radius:6px; }
.vs-prompt-custom { display:flex; flex-direction:column; gap:10px; min-width:0; max-height:460px; overflow:auto; padding-right:2px; }
.vs-prompt-custom-head { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.vs-prompt-custom-head strong { font-size:13px; }
.vs-prompt-custom-head span { font-size:10.5px; color:var(--dsw-alias-label-tertiary); }
.vs-prompt-add-form { border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-base); padding:12px; display:flex; flex-direction:column; gap:9px; }
.vs-prompt-add-form .vs-field { margin-bottom:0; }
.vs-prompt-add-form .vs-textarea { min-height:90px; resize:vertical; }
.vs-prompt-form-actions { display:flex; justify-content:flex-end; gap:8px; }
.vs-form-error { font-size:10.5px; color:var(--dsw-alias-state-error-primary); }
.vs-prompt-empty { border:1px dashed var(--dsw-alias-border-l2); border-radius:12px; padding:40px 20px; text-align:center; color:var(--dsw-alias-label-secondary); display:flex; flex-direction:column; align-items:center; gap:6px; }
.vs-prompt-empty strong { font-size:12.5px; color:var(--dsw-alias-label-primary); }
.vs-prompt-empty p { margin:0; font-size:11px; line-height:1.7; max-width:360px; }
.vs-prompt-item-head { display:flex; align-items:flex-start; justify-content:space-between; gap:6px; }
.vs-prompt-item-head strong { min-width:0; }
.vs-prompt-remove { appearance:none; border:0; background:transparent; color:var(--dsw-alias-label-tertiary); cursor:pointer; padding:2px; border-radius:5px; display:grid; place-items:center; flex:none; }
.vs-prompt-remove:hover { color:var(--dsw-alias-state-error-primary); background:var(--dsw-alias-bg-layer-2); }
.vs-camera-preview { white-space:pre-wrap; font-size:10.5px; line-height:1.6; color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:10px 12px; max-height:150px; overflow:auto; }
.vs-char-layout { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr); gap:16px; }
.vs-char-list { display:flex; flex-direction:column; gap:7px; }
.vs-char-item { display:flex; align-items:center; gap:9px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-base); padding:8px; }
.vs-char-avatar { width:38px; height:38px; border-radius:8px; overflow:hidden; background:var(--dsw-alias-bg-layer-2); flex:none; display:grid; place-items:center; color:var(--dsw-alias-label-tertiary); }
.vs-char-avatar img { width:100%; height:100%; object-fit:cover; }
.vs-char-info { min-width:0; flex:1; }
.vs-char-name { font-size:11.5px; font-weight:650; }
.vs-char-desc { font-size:9.5px; color:var(--dsw-alias-label-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-empty { padding:26px 10px; text-align:center; font-size:11px; color:var(--dsw-alias-label-tertiary); border:1px dashed var(--dsw-alias-border-l1); border-radius:10px; }

/* Creator column: libtv-style big canvas */
.vs-grid { grid-template-columns:minmax(400px,.9fr) minmax(620px,1.5fr); }
.vs-create-card { background:var(--dsw-alias-bg-layer-1); }
.vs-create-card .vs-left-scroll { padding:0 16px 12px; }
.vs-ref-section { margin-bottom:11px; }
.vs-prompt-section { margin-bottom:13px; }
.vs-prompt-section .vs-textarea { min-height:156px; font-size:14px; line-height:1.72; }
.vs-visual-section { border:1px solid var(--dsw-alias-border-l1); border-radius:13px; background:var(--dsw-alias-bg-base); padding:12px; }
.vs-visual-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:9px; }
.vs-visual-tabs { display:flex; align-items:center; gap:4px; padding:3px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-layer-1); margin-bottom:10px; }
.vs-visual-tab {
  appearance:none; border:1px solid transparent; border-radius:6px; background:transparent; color:var(--dsw-alias-label-secondary);
  padding:5px 11px; font:inherit; font-size:11px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:5px;
}
.vs-visual-tab:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.vs-visual-tab.active { background:var(--dsw-alias-bg-layer-1); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); box-shadow:0 1px 2px rgba(0,0,0,.05); }
.vs-camera-tab { margin-left:auto; }
.vs-camera-tab.has-note { color:var(--dsw-alias-brand-primary); }
.vs-visual-gallery { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:6px; }
.vs-visual-card {
  appearance:none; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1);
  padding:0; overflow:hidden; text-align:left; font:inherit; color:var(--dsw-alias-label-primary); cursor:pointer;
  transition:border-color .15s ease, box-shadow .15s ease, transform .15s ease;
}
.vs-visual-card:hover { border-color:var(--dsw-alias-border-l2); transform:translateY(-1px); }
.vs-visual-card.active { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 14%, transparent); }
.vs-visual-thumb { position:relative; aspect-ratio:1/1; background:var(--dsw-alias-bg-layer-2); overflow:hidden; }
.vs-visual-thumb img { width:100%; height:100%; object-fit:cover; display:block; transition:transform .25s ease; }
.vs-visual-card:hover .vs-visual-thumb img { transform:scale(1.035); }
.vs-visual-check { position:absolute; right:6px; top:6px; width:20px; height:20px; border-radius:50%; display:grid; place-items:center; background:var(--dsw-alias-brand-primary); color:#fff; box-shadow:0 2px 7px rgba(0,0,0,.3); }
.vs-visual-meta { padding:7px 8px 8px; }
.vs-visual-meta strong { display:block; font-size:11px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-visual-meta span { display:block; margin-top:1px; font-size:9px; color:var(--dsw-alias-label-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-camera-status { display:flex; align-items:center; gap:6px; margin-top:9px; padding:6px 8px; border-radius:7px; background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-secondary); font-size:10px; }
.vs-camera-status svg { color:var(--dsw-alias-brand-primary); flex:none; }
.vs-camera-status span { flex:1; }
.vs-camera-status button { appearance:none; border:0; background:transparent; color:var(--dsw-alias-label-tertiary); font:inherit; font-size:10px; cursor:pointer; }
.vs-bottom-bar { flex:none; border-top:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); padding:11px 16px 13px; display:flex; flex-direction:column; gap:9px; }
.vs-option-row { display:grid; grid-template-columns:minmax(250px,1.35fr) 88px 88px 82px; gap:8px; align-items:end; }
.vs-modebar-compact { padding:3px; border-radius:9px; }
.vs-modebar-compact .vs-mode { padding:5px 4px; border-radius:6px; }
.vs-modebar-compact .vs-mode strong { font-size:11px; }
.vs-modebar-compact .vs-mode span { font-size:8.5px; margin-top:1px; }
.vs-bottom-field { display:flex; flex-direction:column; gap:4px; min-width:0; }
.vs-bottom-field > span { font-size:11.5px; font-weight:600; color:var(--dsw-alias-label-secondary); padding-left:2px; }
.vs-bottom-field .vs-select { height:31px; font-size:12px; padding:0 24px 0 8px; border-radius:7px; }
.vs-bottom-aux { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.vs-bottom-aux .vs-advanced { margin-top:0; gap:8px; }
.vs-bottom-hint { min-width:0; font-size:9.5px; color:var(--dsw-alias-label-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-align:right; }
.vs-generate-row { display:flex; align-items:center; gap:9px; }
.vs-model-pill { flex:1; min-width:0; height:37px; display:flex; align-items:center; gap:7px; padding:0 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-base); }
.vs-model-dot { width:7px; height:7px; border-radius:50%; background:var(--dsw-alias-state-success-primary); flex:none; }
.vs-model-select { height:31px; border:0; background-color:transparent; padding-left:0; font-size:11.5px; font-weight:600; box-shadow:none; }
.vs-model-select:focus { box-shadow:none; }
.vs-model-name { font-size:11.5px; font-weight:600; }
.vs-generate-btn { width:196px; height:37px; flex:none; border-radius:9px; font-size:12.5px; }
.vs-dot-canvas { position:absolute; inset:0; width:100%; height:100%; color:rgba(208,226,218,.58); opacity:.62; pointer-events:none; }
.vs-stage.is-light .vs-dot-canvas { color:var(--vs-dot-color, rgba(22,30,28,.32)); opacity:.7; }

/* Character persona images */
.vs-char-layout { grid-template-columns:minmax(0,1fr) 330px; }
.vs-char-setting { width:62px; height:82px; flex:none; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; overflow:hidden; background:var(--dsw-alias-bg-layer-2); display:grid; place-items:center; color:var(--dsw-alias-label-tertiary); }
.vs-char-setting img { width:100%; height:100%; object-fit:cover; display:block; }
.vs-char-kind { margin-top:3px; font-size:9px; color:var(--dsw-alias-label-tertiary); }
.vs-char-form { padding:13px; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; background:var(--dsw-alias-bg-base); }
.vs-char-setting-preview { position:relative; margin-top:8px; height:220px; border:1px dashed var(--dsw-alias-border-l2); border-radius:10px; overflow:hidden; display:flex; align-items:center; justify-content:center; background:var(--dsw-alias-bg-layer-1); }
.vs-char-setting-preview.filled { border-style:solid; border-color:var(--dsw-alias-border-l1); }
.vs-char-setting-preview img { width:100%; height:100%; object-fit:contain; display:block; background:var(--dsw-alias-bg-layer-2); }
.vs-char-setting-empty { display:flex; flex-direction:column; align-items:center; gap:5px; color:var(--dsw-alias-label-tertiary); }
.vs-char-setting-empty strong { font-size:12px; color:var(--dsw-alias-label-secondary); }
.vs-char-setting-empty span { font-size:9.5px; }
.vs-char-upload { position:absolute; right:8px; bottom:8px; background:var(--dsw-alias-bg-layer-1); }
.vs-context-menu { position:fixed; z-index:13000; min-width:176px; padding:4px; border:1px solid var(--dsw-alias-border-l2); border-radius:9px; background:var(--dsw-alias-bg-layer-1); box-shadow:0 12px 32px rgba(0,0,0,.2); animation:vs-pop-in .18s var(--vs-ease-out, cubic-bezier(.16,1,.3,1)) both; }
.vs-context-item { display:flex; align-items:center; gap:7px; width:100%; padding:8px 10px; border:0; border-radius:6px; background:transparent; color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; line-height:1.4; text-align:left; cursor:pointer; }
.vs-context-item:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); }
.vs-context-item:disabled { opacity:.45; cursor:default; }
.vs-toast { position:fixed; left:50%; bottom:84px; transform:translateX(-50%); z-index:1400; max-width:80vw; padding:9px 14px; border-radius:9px; background:#1c2422; color:#f2f7f4; font-size:12px; box-shadow:0 12px 30px rgba(0,0,0,.28); }
.vs-spin { animation:vs-spin 1s linear infinite; }
/* m02109: reference library, light preview, unified bottom controls */
.vs-library-btn { appearance:none; height:28px; padding:0 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); font:inherit; font-size:11.5px; font-weight:600; display:inline-flex; align-items:center; gap:5px; cursor:pointer; }
.vs-library-btn:hover { border-color:var(--dsw-alias-border-l2); color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-2); }
.vs-library-count { min-width:16px; height:16px; padding:0 4px; border-radius:999px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-tertiary); font-size:8.5px; display:inline-grid; place-items:center; }
.vs-result-meta { flex:none; display:flex; align-items:center; gap:8px; flex-wrap:wrap; padding:0 18px 9px; font-size:12px; color:var(--dsw-alias-label-secondary); font-variant-numeric:tabular-nums; }
.vs-result-count { margin-left:auto; font-size:9.5px; color:var(--dsw-alias-label-tertiary); }
.vs-stage { min-height:280px; max-height:none; }
.vs-stage.is-light { position:relative; background:linear-gradient(160deg, #f4f8f5 0%, #eef4f1 52%, #f8f5ee 100%); border-color:rgba(47,78,66,.12); }
.vs-stage.is-light::before { content:''; position:absolute; inset:-15%; z-index:0; pointer-events:none; background:radial-gradient(34% 40% at 24% 24%, rgba(255,255,255,.72), transparent 68%), radial-gradient(26% 32% at 76% 12%, rgba(255,255,255,.46), transparent 70%); filter:blur(10px); animation:vs-light-drift 9s ease-in-out infinite; }
.vs-stage.is-light::after { content:''; position:absolute; inset:0; z-index:0; pointer-events:none; background:linear-gradient(115deg, transparent 25%, rgba(255,255,255,.26) 47%, transparent 62%); transform:translateX(-30%); animation:vs-light-sweep 11s ease-in-out infinite; }
.vs-stage.is-light.has-result::before, .vs-stage.is-light.has-result::after { display:none; }
@keyframes vs-light-drift { 0%,100% { transform:translate3d(-1%,0,0) scale(1); opacity:.8; } 50% { transform:translate3d(2%,1%,0) scale(1.06); opacity:1; } }
@keyframes vs-light-sweep { 0%,100% { transform:translateX(-38%); opacity:.35; } 50% { transform:translateX(32%); opacity:.7; } }
.vs-stage .vs-dot-canvas { color:var(--vs-dot-color, rgba(22,30,28,.34)); opacity:.7; }
.vs-stage.is-light .vs-stage-busy, .vs-stage.is-light .vs-stage-error { color:var(--dsw-alias-label-primary); }
.vs-stage.is-light .vs-stage-busy span, .vs-stage.is-light .vs-stage-error span { color:var(--dsw-alias-label-tertiary); }
.vs-stage.is-light .vs-busy-bar { background:rgba(20,40,34,.10); }
.vs-ref-lib-tabs { display:flex; align-items:center; gap:4px; padding:3px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-base); }
.vs-ref-lib-tab { appearance:none; border:1px solid transparent; border-radius:6px; background:transparent; color:var(--dsw-alias-label-secondary); padding:6px 11px; font:inherit; font-size:11px; font-weight:600; display:inline-flex; align-items:center; gap:5px; cursor:pointer; }
.vs-ref-lib-tab:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.vs-ref-lib-tab.active { background:var(--dsw-alias-bg-layer-1); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); box-shadow:0 1px 2px rgba(0,0,0,.05); }
.vs-ref-lib-tab .vs-count { margin-left:2px; }
.vs-tag-row { display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
.vs-tag-chip { appearance:none; height:24px; padding:0 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); font:inherit; font-size:9.5px; cursor:pointer; }
.vs-tag-chip:hover { border-color:var(--dsw-alias-border-l2); color:var(--dsw-alias-label-primary); }
.vs-tag-chip.active { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-base)); font-weight:600; }
.vs-asset-tags { display:flex; gap:3px; flex-wrap:wrap; margin-top:3px; }
.vs-asset-tag { font-size:9.5px; color:var(--dsw-alias-label-tertiary); border:1px solid var(--dsw-alias-border-l1); border-radius:3px; padding:0 3px; }
.vs-asset-detail { margin-top:14px; padding:12px 14px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-base); }
.vs-char-pick-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(126px,1fr)); gap:9px; margin-top:10px; }
.vs-char-pick-card { display:flex; flex-direction:column; align-items:stretch; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-base); overflow:hidden; }
.vs-char-pick-avatar { width:100%; height:auto; aspect-ratio:16/9; flex:none; border-radius:0; overflow:hidden; background:var(--dsw-alias-bg-layer-2); display:grid; place-items:center; color:var(--dsw-alias-label-tertiary); }

.vs-char-pick-avatar img { width:100%; height:100%; object-fit:cover; display:block; }
.vs-char-pick-info { min-width:0; flex:1; padding:6px 7px 0; }
.vs-char-pick-info strong { display:block; font-size:11.5px; font-weight:650; }
.vs-char-pick-status { display:block; margin-top:2px; font-size:10px; color:var(--dsw-alias-label-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-char-pick-actions { display:flex; gap:4px; padding:6px 7px 7px; }
.vs-char-pick-actions .vs-btn { height:24px; padding:0 6px; font-size:10px; border-radius:6px; flex:1 1 0; }
.vs-params-trigger { height:31px; font-size:11.5px; }
@media (max-width:1200px) {
  .vs-grid { display:flex; flex-direction:column; overflow:auto; }
  .vs-card { flex:none; max-height:none; }
  .vs-left-scroll { overflow:visible; }
  .vs-prompt-block { min-height:260px; }
}
@media (max-width:900px) {
  .vs-page { padding:14px 16px 18px; }
  .vs-head { grid-template-columns:1fr; row-gap:10px; }
  .vs-head-right { justify-content:flex-start; flex-wrap:wrap; }
  .vs-head-actions { order:1; width:100%; justify-content:flex-end; margin-left:0; }
  .vs-providers { order:2; flex:1 1 100%; flex-wrap:wrap; overflow:visible; }
  .vs-grid { grid-template-columns:1fr; overflow:auto; }
  .vs-card { max-height:none; }
  .vs-preset-row { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .vs-visual-gallery { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .vs-option-row { grid-template-columns:1fr 1fr 1fr; }
  .vs-option-row .vs-modebar { grid-column:1 / -1; }
  .vs-prompt-layout, .vs-char-layout, .vs-form-grid { grid-template-columns:1fr; }
}

/* m01603: compact creator column, popover pickers and camera carousel */
.vs-ref-banner { border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-base); padding:8px 10px 9px; margin-bottom:11px; }
.vs-ref-banner-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; }
.vs-ref-banner-head > span:first-child { font-size:11.5px; font-weight:650; color:var(--dsw-alias-label-secondary); }
.vs-ref-banner-head .vs-count { font-size:11px; font-weight:500; }
.vs-ref-banner-body { min-height:62px; display:flex; align-items:center; }
.vs-ref-strip { display:flex; align-items:center; gap:7px; width:100%; overflow-x:auto; padding:4px 0 6px; }
.vs-ref-banner .vs-ref-slot { width:62px; height:62px; border-radius:8px; flex:none; }
.vs-ref-banner .vs-ref-empty strong { font-size:10.5px; }
.vs-ref-banner .vs-ref-empty span { font-size:9.5px; }
.vs-ref-banner-empty { display:flex; align-items:center; gap:7px; min-height:56px; padding:0 6px; color:var(--dsw-alias-label-tertiary); font-size:11.5px; }
.vs-left-scroll { display:flex; flex-direction:column; }
.vs-prompt-block { margin-bottom:10px; display:flex; flex-direction:column; flex:1 1 auto; min-height:0; }
.vs-prompt-block .vs-textarea-wrap { flex:1 1 auto; display:flex; min-height:0; }
.vs-prompt-block .vs-textarea { flex:1 1 auto; height:100%; min-height:0; overflow:auto; font-size:14px; line-height:1.72; }
.vs-toolrow { display:flex; flex-wrap:wrap; align-items:center; gap:4px; }
.vs-toolrow .vs-tool-chip { height:29px; padding:0 8px; font-size:11.5px; }
.vs-tool-preset.active, .vs-tool-camera.active { border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); color:var(--dsw-alias-brand-primary); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)); }
.vs-tool-chip i { font-style:normal; color:var(--dsw-alias-brand-primary); margin-left:1px; }
.vs-selected-chips { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin-top:8px; }
.vs-selected-chip { padding:3px 7px; border-radius:999px; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-label-secondary); font-size:10.5px; }
.vs-selected-clear { appearance:none; border:0; background:transparent; color:var(--dsw-alias-label-tertiary); font:inherit; font-size:10px; cursor:pointer; padding:3px 4px; }
.vs-bottom-controls { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,.78fr) minmax(0,.95fr); gap:7px; align-items:end; }
.vs-bottom-select { width:100%; min-width:0; }
.vs-bottom-static { display:block; height:31px; line-height:31px; padding:0 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; font-size:11px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.vs-params-wrap { position:relative; min-width:0; }
.vs-params-trigger { width:100%; height:31px; display:flex; flex-direction:row; align-items:center; gap:6px; padding:0 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; font-size:11.5px; cursor:pointer; text-align:left; }
.vs-params-trigger:hover, .vs-params-trigger.open { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.vs-params-trigger > span:nth-child(2) { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.vs-params-trigger svg { flex:none; color:var(--dsw-alias-label-tertiary); }
.vs-params-caret { display:flex; }
.vs-params-popover { position:absolute; right:0; bottom:calc(100% + 8px); z-index:120; width:318px; max-width:calc(100vw - 46px); padding:12px; border:1px solid var(--dsw-alias-border-l1); border-radius:13px; background:var(--dsw-alias-bg-layer-1); box-shadow:0 20px 48px rgba(0,0,0,.22); }
.vs-params-group + .vs-params-group { margin-top:10px; }
.vs-params-label { display:block; margin-bottom:5px; font-size:9.5px; font-weight:650; color:var(--dsw-alias-label-tertiary); }
.vs-params-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:5px; }
.vs-params-option { appearance:none; height:29px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-secondary); font:inherit; font-size:10.5px; cursor:pointer; }
.vs-params-option:hover { border-color:var(--dsw-alias-border-l2); color:var(--dsw-alias-label-primary); }
.vs-params-option.active { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-brand-primary); color:#fff; }
.vs-generate-full { width:100%; height:38px; border-radius:9px; }
.vs-preset-gallery { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:9px; max-height:min(58vh,560px); overflow:auto; padding:2px; }
.vs-preset-card { appearance:none; padding:0; overflow:hidden; text-align:left; font:inherit; color:var(--dsw-alias-label-primary); cursor:pointer; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s ease, transform .15s ease, box-shadow .15s ease; }
.vs-preset-card:hover { border-color:var(--dsw-alias-border-l2); transform:translateY(-1px); }
.vs-preset-card.active { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 14%, transparent); }
.vs-preset-visual { position:relative; aspect-ratio:16/9; background:var(--dsw-alias-bg-layer-2); overflow:hidden; }
.vs-preset-visual img { width:100%; height:100%; object-fit:cover; display:block; transition:transform .25s ease; }
.vs-preset-card:hover .vs-preset-visual img { transform:scale(1.03); }
.vs-preset-check { position:absolute; right:7px; top:7px; width:20px; height:20px; border-radius:50%; background:var(--dsw-alias-brand-primary); color:#fff; display:grid; place-items:center; box-shadow:0 2px 7px rgba(0,0,0,.28); }
.vs-preset-colors { position:absolute; left:7px; right:7px; bottom:7px; display:flex; gap:3px; height:7px; filter:drop-shadow(0 1px 2px rgba(0,0,0,.35)); }
.vs-preset-colors span { flex:1 1 0; border-radius:3px; border:1px solid rgba(255,255,255,.32); }
.vs-preset-card-body { padding:7px 8px 8px; }
.vs-preset-card-body strong { display:block; font-size:11px; font-weight:650; }
.vs-preset-card-body p { margin:3px 0 6px; font-size:9px; line-height:1.35; color:var(--dsw-alias-label-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vs-preset-tag { font-size:8.5px; color:var(--dsw-alias-label-tertiary); }
.vs-camera-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; }
.vs-camera-col { display:flex; flex-direction:column; gap:6px; min-width:0; }
.vs-camera-arrow { height:24px; display:grid; place-items:center; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-secondary); cursor:pointer; }
.vs-camera-arrow:hover { border-color:var(--dsw-alias-border-l2); color:var(--dsw-alias-label-primary); }
.vs-camera-card { min-height:188px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; padding:12px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-base); text-align:center; }
.vs-camera-card-label { font-size:8.5px; letter-spacing:.09em; text-transform:uppercase; color:var(--dsw-alias-label-tertiary); }
.vs-camera-visual { min-height:74px; display:flex; align-items:center; justify-content:center; color:var(--dsw-alias-label-secondary); }
.vs-camera-number { flex-direction:column; gap:0; }
.vs-camera-number b { font-size:26px; font-weight:650; line-height:1.05; color:var(--dsw-alias-label-primary); }
.vs-camera-number span { font-size:9px; color:var(--dsw-alias-label-tertiary); }
.vs-camera-caption { font-size:11.5px; font-weight:650; }
.vs-camera-sub { font-size:8.5px; line-height:1.35; color:var(--dsw-alias-label-tertiary); }
.vs-camera-summary { margin-top:12px; padding:8px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); display:flex; justify-content:space-between; gap:10px; align-items:center; font-size:10px; color:var(--dsw-alias-label-tertiary); }
.vs-camera-summary strong { color:var(--dsw-alias-label-secondary); font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
@media (max-width:1100px) {
  .vs-camera-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .vs-camera-card { min-height:150px; }
}

/* Shared motion language: same timing/easing family as the image workbench. */
.vs-page {
  --vs-dur-fast:140ms;
  --vs-dur-base:240ms;
  --vs-dur-slow:520ms;
  --vs-ease-out:cubic-bezier(.16,1,.3,1);
  --vs-ease-snap:cubic-bezier(.2,.8,.2,1);
}
@keyframes vs-rise-in { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
@keyframes vs-fade-in { from { opacity:0; } to { opacity:1; } }
@keyframes vs-pop-in { from { opacity:0; transform:scale(.94); } to { opacity:1; transform:none; } }
@keyframes vs-modal-in { from { opacity:0; transform:translateY(12px) scale(.985); } to { opacity:1; transform:none; } }
@keyframes vs-toast-in { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
@keyframes vs-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
@keyframes vs-sheen { 0%,62% { transform:translateX(-130%); } 82%,100% { transform:translateX(330%); } }
.vs-head { animation:vs-rise-in var(--vs-dur-slow) var(--vs-ease-out) both; }
.vs-card { animation:vs-rise-in var(--vs-dur-slow) var(--vs-ease-out) both; transition:border-color .18s ease, box-shadow .22s ease; }
.vs-card:nth-child(2) { animation-delay:70ms; }
.vs-card:hover { border-color:var(--dsw-alias-border-l2); box-shadow:0 14px 34px rgba(15,25,20,.07); }
.vs-btn { transition:background .14s ease, border-color .14s ease, color .14s ease, transform 110ms var(--vs-ease-snap), box-shadow .16s ease; }
.vs-btn:active { transform:scale(.96); }
.vs-btn-primary { position:relative; overflow:hidden; }
.vs-btn-primary::after {
  content:''; position:absolute; top:0; bottom:0; left:0; width:38%;
  background:linear-gradient(90deg, transparent, rgba(255,255,255,.24), transparent);
  transform:translateX(-130%); animation:vs-sheen 4.8s ease-in-out infinite; pointer-events:none;
}
.vs-ref-slot { transition:transform .14s var(--vs-ease-snap), border-color .14s ease, box-shadow .16s ease; }
.vs-ref-slot:hover { box-shadow:0 4px 12px rgba(15,25,20,.10); }
.vs-ref-slot.filled { animation:vs-pop-in .32s var(--vs-ease-out) both; }
.vs-tool-chip { transition:background .14s ease, border-color .14s ease, color .14s ease, transform 110ms var(--vs-ease-snap); }
.vs-tool-chip:active { transform:scale(.96); }
.vs-preset-card { transition:border-color .15s ease, transform .16s var(--vs-ease-out), box-shadow .18s ease; }
.vs-preset-card:hover { transform:translateY(-2px); box-shadow:0 10px 22px rgba(15,25,20,.08); }
.vs-preset-visual img { transition:transform .4s var(--vs-ease-out); }
.vs-preset-card:hover .vs-preset-visual img { transform:scale(1.045); }
.vs-history-item { transition:transform .16s var(--vs-ease-out), border-color .14s ease, box-shadow .16s ease; }
.vs-history-item:hover { transform:translateY(-2px); }
.vs-overlay { animation:vs-fade-in .18s ease both; }
.vs-modal { animation:vs-modal-in .26s var(--vs-ease-out) both; }
.vs-toast { animation:vs-toast-in .22s var(--vs-ease-out) both; }
.vs-stage-empty-icon { animation:vs-float 5.8s ease-in-out infinite; }
.vs-stage { transition:background .45s ease, border-color .2s ease, box-shadow .2s ease; }
.vs-result-meta { animation:vs-fade-in .3s ease both; }
.vs-history { flex:0 0 136px; display:flex; flex-direction:column; min-height:0; }
.vs-history-head { flex:none; }
.vs-history-list { flex:1 1 auto; min-height:0; align-items:stretch; }
.vs-history-item { flex:0 0 112px; height:auto; min-height:0; }
.vs-history-empty { padding:18px 0; }
@media (max-width:1200px) {
  .vs-history { flex-basis:122px; }
}
.vs-asset-thumb { position:relative; cursor:zoom-in; }
.vs-asset-preview-hint { position:absolute; right:4px; bottom:4px; z-index:2; padding:1px 5px; border-radius:999px; background:rgba(10,16,12,.62); color:#fff; font-size:9px; line-height:1.5; opacity:0; transition:opacity .16s ease; pointer-events:none; }
.vs-asset-card:hover .vs-asset-preview-hint { opacity:1; }
.vs-asset-rename { display:flex; align-items:center; gap:6px; margin-top:8px; }
.vs-asset-rename .vs-input { flex:1 1 auto; height:30px; font-size:11px; }
.vs-media-viewer { position:fixed; inset:0; z-index:15000; background:rgba(6,10,8,.74); display:flex; align-items:center; justify-content:center; padding:32px; animation:vs-fade-in .16s ease both; }
.vs-media-viewer-card { width:fit-content; min-width:320px; max-width:min(96vw,1100px); max-height:90vh; display:flex; flex-direction:column; gap:10px; padding:14px; border-radius:14px; background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l2); box-shadow:0 24px 72px rgba(0,0,0,.3); animation:vs-pop-in .22s var(--vs-ease-out) both; }
.vs-media-viewer-head { display:flex; align-items:center; gap:10px; }
.vs-media-viewer-head strong { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; }
.vs-media-viewer-close { width:26px; height:26px; display:grid; place-items:center; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); cursor:pointer; }
.vs-media-viewer-image { display:block; width:auto; height:auto; max-width:100%; max-height:76vh; object-fit:contain; border-radius:9px; background:transparent; margin:0 auto; }
.vs-media-viewer-video { display:block; width:min(980px,90vw); max-height:76vh; object-fit:contain; border-radius:9px; background:#0c120f; }
.vs-media-viewer-audio { min-height:200px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:18px; border-radius:9px; background:linear-gradient(145deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-2)), var(--dsw-alias-bg-layer-2)); }
.vs-media-viewer-audio-icon { width:78px; height:78px; border-radius:50%; display:grid; place-items:center; color:var(--dsw-alias-brand-primary); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1)); }
.vs-media-viewer-audio audio { width:min(520px,80vw); }
.vs-selected-chip { display:inline-flex; align-items:stretch; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1)); border-radius:999px; background:color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)); overflow:hidden; }
.vs-chip-edit { border:0; background:transparent; color:var(--dsw-alias-brand-primary); padding:4px 4px 4px 9px; font-size:10.5px; cursor:pointer; }
.vs-chip-remove { border:0; border-left:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); background:transparent; color:var(--dsw-alias-label-secondary); width:22px; display:grid; place-items:center; cursor:pointer; }
.vs-chip-remove:hover { color:var(--dsw-alias-state-danger-primary); background:color-mix(in srgb, var(--dsw-alias-state-danger-primary) 8%, transparent); }
`
      document.head.appendChild(style)
    }

    /* ---------------------------------------------------------------- */
    /* Icons                                                             */
    /* ---------------------------------------------------------------- */

    function svg(paths, size = 16, viewBox = '0 0 24 24') {
      return h('svg', {
        width: size, height: size, viewBox, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true',
      }, paths.map((d, index) => h('path', { key: index, d })))
    }
    const icons = {
      logo: (s = 22) => svg(['M4 6.5h16v11H4z', 'M4 9.5h16', 'M7 6.5 9 3.5', 'M12 6.5l2-3', 'M17 6.5l2-3'], s),
      gear: (s = 16) => svg(['M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z', 'M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 8.96 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z'], s),
      close: (s = 16) => svg(['M6 6l12 12', 'M18 6 6 18'], s),
      plus: (s = 16) => svg(['M12 5v14', 'M5 12h14'], s),
      upload: (s = 15) => svg(['M12 16V4', 'm7 9 5-5 5 5', 'M5 20h14'], s),
      link: (s = 15) => svg(['M10 13a5 5 0 0 0 7.1.1l1.4-1.4a5 5 0 0 0-7.1-7.1L10 5.9', 'M14 11a5 5 0 0 0-7.1-.1l-1.4 1.4a5 5 0 0 0 7.1 7.1L14 18.1'], s),
      image: (s = 15) => svg(['M4 5h16v14H4z', 'm4 15 4-4 4 4 3-3 5 5', 'M9 9h.01'], s),
      film: (s = 15) => svg(['M4 6.5h16v11H4z', 'M4 9.5h16', 'M7 6.5 9 3.5', 'M12 6.5l2-3', 'M17 6.5l2-3'], s),
      palette: (s = 15) => svg(['M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-1.5a1.8 1.8 0 0 0-1.3 3 1.8 1.8 0 0 1-1.3 3Z', 'M7.5 11h.01', 'M10 7.5h.01', 'M14 7.5h.01', 'M16.5 11h.01'], s),
      frame: (s = 15) => svg(['M4 8V5h3', 'M20 8V5h-3', 'M4 16v3h3', 'M20 16v3h-3', 'M8 8h8v8H8z'], s),
      wave: (s = 15) => svg(['M3 12c2.5-5 4-5 6.5 0s4 5 6.5 0 4-5 5 0'], s),
      light: (s = 15) => svg(['M12 2.8v2.2', 'M12 19v2.2', 'M4.9 4.9 6.5 6.5', 'M17.5 17.5l1.6 1.6', 'M2.8 12H5', 'M19 12h2.2', 'M4.9 19.1l1.6-1.6', 'M17.5 6.5l1.6-1.6', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'], s),
      camera: (s = 15) => svg(['M4 7h11v10H4z', 'm15 10 5-3v10l-5-3', 'M8 7V5h4v2'], s),
      library: (s = 15) => svg(['M5 4h4v16H5z', 'M10 4h4v16h-4z', 'M15.5 4.5 19 5l-1.2 15-3.5-.5'], s),
      user: (s = 15) => svg(['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4 21a8 8 0 0 1 16 0'], s),
      trash: (s = 14) => svg(['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v5', 'M14 11v5'], s),
      play: (s = 22) => h('svg', { width: s, height: s, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' }, h('path', { d: 'M8 5.5v13l11-6.5-11-6.5Z' })),
      download: (s = 14) => svg(['M12 4v11', 'm7 10 5 5 5-5', 'M5 20h14'], s),
      copy: (s = 14) => svg(['M8 8h11v12H8z', 'M5 16H3V3h11v2'], s),
      external: (s = 14) => svg(['M14 4h6v6', 'M20 4l-9 9', 'M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5'], s),
      refresh: (s = 14) => svg(['M20 7v5h-5', 'M4 17v-5h5', 'M6.1 9A7 7 0 0 1 19 8l1 4', 'M18 15a7 7 0 0 1-13 1l-1-4'], s),
      radar: (s = 15) => svg(['M12 3a9 9 0 1 0 9 9', 'M12 8a4 4 0 1 0 4 4', 'M12 12l6.4-6.4'], s),
      warn: (s = 16) => svg(['M12 4 2.8 20h18.4L12 4Z', 'M12 9v4', 'M12 17h.01'], s),
      check: (s = 14) => svg(['m5 12 4 4L19 6'], s),
      folder: (s = 14) => svg(['M3 6h7l2 2h9v10H3z'], s),
      chevronUp: (s = 14) => svg(['m6 15 6-6 6 6'], s),
      chevronDown: (s = 14) => svg(['m6 9 6 6 6-6'], s),
    }

    function emptyCanvasIcon(size = 26) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true',
      }, [
        h('rect', { key: 'frame', x: 3.2, y: 4.5, width: 17.6, height: 15, rx: 3 }),
        h('circle', { key: 'sun', cx: 8.6, cy: 9.6, r: 1.5 }),
        h('path', { key: 'hill', d: 'm5.6 16.4 4.1-4.1 3 3 2.5-2.5 3.2 3.6' }),
      ])
    }

    const PRESET_ICONS = { film: icons.film, palette: icons.palette, frame: icons.frame, wave: icons.wave, light: icons.light }

    /* ---------------------------------------------------------------- */
    /* Small helpers                                                     */
    /* ---------------------------------------------------------------- */

    function formatTime(value) {
      if (!value) return ''
      try {
        return new Date(value).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      } catch {
        return ''
      }
    }

    function formatElapsed(ms) {
      const total = Math.max(0, Math.floor(Number(ms || 0) / 1000))
      const minutes = Math.floor(total / 60)
      const seconds = total % 60
      return `${minutes}:${String(seconds).padStart(2, '0')}`
    }

    function formatBytes(bytes) {
      const value = Number(bytes || 0)
      if (value < 1024) return `${value} B`
      if (value < 1024 * 1024) return `${(value / 1024).toFixed(0)} KB`
      return `${(value / 1024 / 1024).toFixed(1)} MB`
    }

    function readFileAsDataURL(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(reader.error || new Error('读取文件失败'))
        reader.readAsDataURL(file)
      })
    }

    function caretMenuPosition(textarea, position) {
      if (!textarea) return { left: 12, top: 38 }
      const style = window.getComputedStyle(textarea)
      const mirror = document.createElement('div')
      const width = Math.max(80, textarea.clientWidth)
      mirror.style.cssText = [
        'position:absolute', 'visibility:hidden', 'top:0', 'left:0',
        `width:${width}px`,
        `font-family:${style.fontFamily || 'inherit'}`,
        `font-size:${style.fontSize || '13.5px'}`,
        `font-weight:${style.fontWeight || '400'}`,
        `font-style:${style.fontStyle || 'normal'}`,
        `line-height:${style.lineHeight || '1.68'}`,
        `letter-spacing:${style.letterSpacing || 'normal'}`,
        `padding:${style.padding || '12px 13px'}`,
        `border:${style.border || '1px solid transparent'}`,
        `box-sizing:${style.boxSizing || 'border-box'}`,
        'white-space:pre-wrap', 'word-wrap:break-word', 'overflow:hidden',
      ].join(';')
      mirror.textContent = textarea.value.slice(0, Math.max(0, position))
      const marker = document.createElement('span')
      marker.textContent = textarea.value.slice(Math.max(0, position)) || ' '
      mirror.appendChild(marker)
      document.body.appendChild(mirror)
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.68 || 22
      const left = Math.max(8, Math.min(marker.offsetLeft - textarea.scrollLeft + 2, width - 248))
      const top = Math.max(6, marker.offsetTop - textarea.scrollTop + lineHeight + 2)
      document.body.removeChild(mirror)
      return { left, top }
    }

    function modelOf(status, id) {
      const providerId = status && status.provider && status.provider.id
      const all = status && Array.isArray(status.models) ? status.models : []
      const models = providerId ? all.filter((item) => !Array.isArray(item.providers) || item.providers.includes(providerId)) : all
      return models.find((item) => item.id === id) || models[0] || all[0] || null
    }

    function defaultSettingsFor(model) {
      if (!model) return { ratio: '16:9', resolution: '720p', duration: 5 }
      return {
        ratio: model.ratios.includes('16:9') ? '16:9' : model.ratios[0],
        resolution: model.resolutions.includes('720p') ? '720p' : model.resolutions[0],
        duration: model.durations.includes(5) ? 5 : model.durations[0],
      }
    }

    function composePrompt(prompt, presetSelection, cameraSelection) {
      const fragments = []
      for (const group of PRESET_GROUPS) {
        const id = presetSelection[group.id]
        if (!id) continue
        const option = group.options.find((item) => item.id === id)
        if (option) fragments.push(option.prompt)
      }
      const sections = []
      if (fragments.length > 0) sections.push(`【视觉设计】${fragments.join('；')}。`)
      if (cameraSelection) sections.push(`【相机控制】${buildCameraPrompt(cameraSelection)}`)
      if (sections.length === 0) return prompt.trim()
      return `${prompt.trim()}\n\n${sections.join('\n')}`
    }

    function cameraSummary(selection) {
      if (!selection) return ''
      const camera = CAMERA_PROFILES.find((item) => item.id === selection.camera) || CAMERA_PROFILES[0]
      const lens = LENS_PROFILES.find((item) => item.id === selection.lens) || LENS_PROFILES[0]
      return `${camera.label} · ${lens.label} · ${selection.focal}mm · f/${selection.aperture}`
    }

    function api(path, options = {}) {
      return fetch(`${API}${path}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      }).then(async (response) => {
        let data = null
        try {
          data = await response.json()
        } catch {
          data = null
        }
        if (!response.ok || !data || data.ok === false) {
          const error = data && data.error ? data.error : {}
          throw new Error(error.message || `请求失败（HTTP ${response.status}）`)
        }
        return data
      })
    }

    /* ---------------------------------------------------------------- */
    /* Shared UI                                                         */
    /* ---------------------------------------------------------------- */

    function Overlay(props) {
      return h('div', {
        className: 'vs-overlay',
        onMouseDown: (event) => { if (event.target === event.currentTarget) props.onClose() },
      }, h('div', { className: `vs-modal${props.narrow ? ' narrow' : props.wide ? ' wide' : ''}` },
        h('div', { className: 'vs-modal-head' },
          h('div', {},
            h('h2', { className: 'vs-modal-title' }, props.title),
            props.subtitle ? h('p', { className: 'vs-modal-sub' }, props.subtitle) : null,
          ),
          h('button', { className: 'vs-close', onClick: props.onClose, 'aria-label': '关闭' }, icons.close(16)),
        ),
        h('div', { className: 'vs-modal-body' }, props.children),
        props.footer ? h('div', { className: 'vs-modal-foot' }, props.footer) : null,
      ))
    }

    function Field(props) {
      return h('div', { className: 'vs-field' + (props.className ? ` ${props.className}` : '') },
        props.label ? h('label', { className: 'vs-label' }, h('span', {}, props.label), props.extra || null) : null,
        props.children,
      )
    }

    /** Full-canvas dot field; every dot breathes on its own random phase. */
    function DotField(props) {
      const canvasRef = React.useRef(null)
      const animated = !(props && props.animated === false)
      React.useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return undefined
        const context = canvas.getContext('2d')
        if (!context) return undefined

        const reduced = !animated || (typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        let frame = 0
        let width = 0
        let height = 0
        let dots = []
        let color = 'rgb(128,128,128)'

        const build = () => {
          const rect = canvas.getBoundingClientRect()
          width = Math.max(1, Math.round(rect.width))
          height = Math.max(1, Math.round(rect.height))
          canvas.width = Math.round(width * dpr)
          canvas.height = Math.round(height * dpr)
          context.setTransform(dpr, 0, 0, dpr, 0, 0)
          color = getComputedStyle(canvas).color || color
          dots = []
          const gap = 12
          const inset = 8
          for (let y = inset; y <= height - inset; y += gap) {
            for (let x = inset; x <= width - inset; x += gap) {
              dots.push({
                x,
                y,
                radius: 1.4 + Math.random() * 0.35,
                jitter: (Math.random() - 0.5) * 0.4,
                floor: 0.05 + Math.random() * 0.02,
                peak: 0.34 + Math.random() * 0.08,
              })
            }
          }
        }

        const draw = (time) => {
          context.clearRect(0, 0, width, height)
          context.fillStyle = color
          const seconds = time / 1000
          const halfWidth = Math.max(1, width / 2)
          const halfHeight = Math.max(1, height / 2)
          const maxRadius = Math.max(1, Math.hypot(halfWidth, halfHeight))
          const breath = 0.72 + 0.28 * Math.sin(seconds * 0.85)
          for (const dot of dots) {
            const radial = Math.hypot(dot.x - halfWidth, dot.y - halfHeight) / maxRadius
            const edgeT = Math.max(0, Math.min(1, (radial - 0.94) / 0.06))
            const mask = 1 - edgeT * edgeT * (3 - 2 * edgeT)
            const wave = 0.5 + 0.5 * Math.sin(seconds * 0.8 - radial * 2.4 + dot.jitter)
            context.globalAlpha = (reduced ? 0.22 : (dot.floor + (dot.peak - dot.floor) * wave) * breath) * mask
            context.beginPath()
            context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2)
            context.fill()
          }
          context.globalAlpha = 1
          if (!reduced) frame = requestAnimationFrame(draw)
        }

        build()
        if (reduced) draw(1200)
        else frame = requestAnimationFrame(draw)

        const observer = typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
            build()
            if (reduced) draw(1200)
          })
          : null
        if (observer) observer.observe(canvas)

        return () => {
          cancelAnimationFrame(frame)
          if (observer) observer.disconnect()
        }
      }, [animated])

      return h('canvas', { ref: canvasRef, className: 'vs-dot-canvas', 'aria-hidden': 'true' })
    }

    const THEME_OPTIONS = [
      { id: 'auto', label: '自动', colors: ['#f2f6f4', '#24312c'] },
      { id: 'mist', label: '晨雾', colors: ['#f2f6f4', '#5c8a7b'] },
      { id: 'cream', label: '奶油', colors: ['#faf7f1', '#a97c54'] },
      { id: 'haze', label: '薄雾蓝', colors: ['#f3f6fa', '#5f7fa5'] },
      { id: 'lilac', label: '丁香', colors: ['#f8f5f8', '#8a6f99'] },
    ]

    function SettingsModal(props) {
      const status = props.status
      const [providerId, setProviderId] = React.useState((status.provider && status.provider.id) || 'one2api')
      const [baseUrl, setBaseUrl] = React.useState((status.settings && status.settings.baseUrl) || (status.provider && status.provider.baseUrl) || '')
      const [apiKey, setApiKey] = React.useState('')
      const [defaultModel, setDefaultModel] = React.useState((status.settings && status.settings.defaultModel) || '')
      const [assetDir, setAssetDir] = React.useState((status.settings && status.settings.assetDir) || '')
      const [confirmCost, setConfirmCost] = React.useState(status.settings ? status.settings.confirmCost !== false : true)
      const [theme, setTheme] = React.useState((status.settings && status.settings.theme) || 'auto')
      const [modelAliases, setModelAliases] = React.useState(() => ({ ...((status.settings && status.settings.modelAliases) || {}) }))
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')
      const [message, setMessage] = React.useState('')

      const providers = Array.isArray(status.providers) ? status.providers : []
      const models = Array.isArray(status.models) ? status.models : []
      const providerModels = models.filter((item) => !Array.isArray(item.providers) || item.providers.includes(providerId))
      const currentProvider = providers.find((item) => item.id === providerId) || null
      const currentProviderHasKey = !!(status.provider && status.provider.id === providerId && status.provider.hasKey)

      const chooseTheme = (value) => {
        setTheme(value)
        if (props.onThemeChange) props.onThemeChange(value)
      }

      const cancel = () => {
        if (props.onThemeChange) props.onThemeChange((status.settings && status.settings.theme) || 'auto')
        props.onClose()
      }

      const persist = async () => {
        await api('/settings', {
          method: 'POST',
          body: JSON.stringify({ theme, provider: providerId, baseUrl, defaultModel, assetDir, confirmCost, modelAliases }),
        })
        if (apiKey.trim() !== '') {
          await api('/credentials', {
            method: 'POST',
            body: JSON.stringify({ provider: providerId, apiKey: apiKey.trim(), baseUrl }),
          })
          setApiKey('')
        }
      }

      const save = async () => {
        setBusy('save')
        setError('')
        setMessage('')
        try {
          await persist()
          if (props.onSaved) await props.onSaved()
          props.onClose()
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      const test = async () => {
        setBusy('test')
        setError('')
        setMessage('')
        try {
          await persist()
          if (props.onSaved) await props.onSaved()
          const result = await api('/test-connection', { method: 'POST' })
          setMessage(`连接成功：共 ${result.modelCount || 0} 个模型${result.videoModels && result.videoModels.length ? `，视频模型 ${result.videoModels.length} 个` : ''}。`)
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      return h(Overlay, {
        title: '配置',
        subtitle: '服务商、默认模型、素材目录与外观',
        wide: true,
        onClose: cancel,
        footer: [
          h('button', { key: 'cancel', className: 'vs-btn vs-btn-ghost', onClick: cancel, disabled: busy !== '' }, '取消'),
          h('button', { key: 'test', className: 'vs-btn vs-btn-ghost', onClick: test, disabled: busy !== '' }, busy === 'test' ? '测试中…' : '保存并测试连接'),
          h('button', { key: 'save', className: 'vs-btn vs-btn-primary', onClick: save, disabled: busy !== '' }, busy === 'save' ? '保存中…' : '保存设置'),
        ],
      },
        error ? h('div', { className: 'vs-note error' }, error) : null,
        message ? h('div', { className: 'vs-note ok' }, message) : null,
        h('div', { className: 'vs-form-grid', style: { marginTop: error || message ? 12 : 0 } },
          h(Field, { label: '服务商', className: 'full' },
            h('select', {
              className: 'vs-select',
              value: providerId,
              onChange: (event) => {
                const next = providers.find((item) => item.id === event.target.value)
                const nextModels = models.filter((item) => !Array.isArray(item.providers) || item.providers.includes(event.target.value))
                setProviderId(event.target.value)
                if (next && next.defaultBaseUrl) setBaseUrl(next.defaultBaseUrl)
                if (nextModels.length > 0) setDefaultModel(nextModels[0].id)
              },
            }, providers.map((item) => h('option', {
              key: item.id,
              value: item.id,
              disabled: !item.implemented,
            }, `${item.label}${item.implemented ? '' : '（占位，暂未接入）'}`))),
          ),
          h(Field, { label: 'Base URL' },
            h('input', {
              className: 'vs-input',
              value: baseUrl,
              onChange: (event) => setBaseUrl(event.target.value),
              placeholder: (currentProvider && currentProvider.defaultBaseUrl) || 'https://你的兼容节点地址',
              spellCheck: false,
            }),
          ),
          h(Field, { label: 'API Key', extra: currentProviderHasKey ? h('span', { className: 'vs-count' }, `已保存 ${status.provider.keyHint}`) : null },
            h('input', {
              className: 'vs-input',
              type: 'password',
              value: apiKey,
              onChange: (event) => setApiKey(event.target.value),
              placeholder: currentProviderHasKey ? '留空则保持现有 Key' : `粘贴 ${(currentProvider && currentProvider.label) || '服务商'} API Key`,
              autoComplete: 'off',
            }),
          ),
          h(Field, { label: '默认模型' },
            h('select', { className: 'vs-select', value: defaultModel, onChange: (event) => setDefaultModel(event.target.value) },
              providerModels.map((item) => h('option', { key: item.id, value: item.id }, item.label)),
            ),
          ),
          h(Field, { label: '模型显示名映射', className: 'full' },
            h('div', { className: 'vs-alias-list' },
              providerModels.map((item) => h('div', { className: 'vs-alias-row', key: item.id },
                h('span', { className: 'vs-alias-id', title: item.id }, item.id),
                h('input', {
                  className: 'vs-input vs-alias-input',
                  value: modelAliases[item.id] || '',
                  placeholder: item.label,
                  onChange: (event) => setModelAliases((current) => ({ ...current, [item.id]: event.target.value })),
                }),
              )),
            ),
            h('div', { className: 'vs-note', style: { marginTop: 6 } }, '仅影响界面显示名称，实际请求仍使用上面的模型 ID。'),
          ),
          currentProvider ? h('div', { className: 'vs-note full' }, h('strong', {}, '接入说明'), `　${currentProvider.hint || ''}`) : null,
          h(Field, { label: '素材目录', className: 'full', extra: h('button', {
            className: 'vs-btn vs-btn-quiet vs-btn-sm',
            type: 'button',
            onClick: () => api('/open-folder', { method: 'POST' }).then((data) => setMessage(`已打开：${data.dir}`)).catch((err) => setError(err.message)),
          }, icons.folder(13), '打开文件夹') },
            h('input', {
              className: 'vs-input',
              value: assetDir,
              onChange: (event) => setAssetDir(event.target.value),
              placeholder: status.settings ? status.settings.assetDirDefault : '',
              spellCheck: false,
            }),
            h('div', { className: 'vs-note', style: { marginTop: 6 } }, '可填绝对路径；留空则使用默认目录。素材文件会复制到该目录。'),
          ),
          h('div', { className: 'vs-field full' },
            h('label', { className: 'vs-check' },
              h('input', { type: 'checkbox', checked: confirmCost, onChange: (event) => setConfirmCost(event.target.checked) }),
              '提交前确认费用与参数',
            ),
          ),
        ),
        h('div', { className: 'vs-label', style: { marginTop: 18 } }, h('span', {}, '界面主题')),
        h('div', { className: 'vs-theme-grid', style: { marginTop: 8 } },
          THEME_OPTIONS.map((item) => h('button', {
            key: item.id,
            type: 'button',
            className: 'vs-theme-option' + (theme === item.id ? ' active' : ''),
            onClick: () => chooseTheme(item.id),
          },
            h('span', { className: 'vs-theme-swatches' }, item.colors.map((color, index) => h('i', { key: index, className: 'vs-theme-swatch', style: { background: color } }))),
            h('span', {}, item.label),
          )),
        ),
      )
    }

    function AssetPicker(props) {
      const [assets, setAssets] = React.useState([])
      const [characters, setCharacters] = React.useState(props.characters || [])
      const [dir, setDir] = React.useState('')
      const [loading, setLoading] = React.useState(true)
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')
      const [tab, setTab] = React.useState(props.initialTab || 'image')
      const [tagFilter, setTagFilter] = React.useState('all')
      const [selectedId, setSelectedId] = React.useState('')
      const [selectedTags, setSelectedTags] = React.useState([])
      const [link, setLink] = React.useState('')
      const [url, setUrl] = React.useState('')
      const [urlType, setUrlType] = React.useState('image')
      const [query, setQuery] = React.useState('')
      const [previewAsset, setPreviewAsset] = React.useState(null)
      const [renaming, setRenaming] = React.useState(false)
      const [nameDraft, setNameDraft] = React.useState('')
      const fileRef = React.useRef(null)

      const tabs = [
        { id: 'character', label: '角色', icon: icons.user },
        { id: 'image', label: '图片', icon: icons.image },
        { id: 'video', label: '视频', icon: icons.film },
        { id: 'audio', label: '声音', icon: icons.wave },
      ]

      const refresh = React.useCallback(async () => {
        setLoading(true)
        try {
          const [assetData, characterData] = await Promise.all([api('/assets'), api('/characters')])
          setAssets(assetData.assets || [])
          setCharacters(characterData.characters || props.characters || [])
          setDir(assetData.dir || '')
          setError('')
        } catch (err) {
          setError(err.message)
        } finally {
          setLoading(false)
        }
      }, [props.characters])

      React.useEffect(() => { refresh() }, [refresh])
      React.useEffect(() => { setCharacters(props.characters || []) }, [props.characters])

      const selected = assets.find((item) => item.id === selectedId) || null
      const isAssetTab = tab !== 'character'
      const search = query.trim().toLowerCase()
      const visible = assets
        .filter((item) => item.type === tab)
        .filter((item) => tab !== 'image' || tagFilter === 'all' || (Array.isArray(item.tags) && item.tags.includes(tagFilter)))
        .filter((item) => search === '' || String(item.name || '').toLowerCase().includes(search))

      const selectAsset = (asset) => {
        setSelectedId(asset.id)
        setSelectedTags(Array.isArray(asset.tags) ? asset.tags : [])
        setLink(asset.publicUrl || '')
        setRenaming(false)
        setError('')
      }

      React.useEffect(() => {
        if (!props.initialAssetId || assets.length === 0) return
        const asset = assets.find((item) => item.id === props.initialAssetId)
        if (asset) {
          setTab(asset.type)
          selectAsset(asset)
        }
      }, [assets, props.initialAssetId])

      const beginRename = () => {
        if (!selected) return
        setNameDraft(selected.name)
        setRenaming(true)
        setError('')
      }

      const saveName = async () => {
        if (!selected) return
        const name = nameDraft.trim()
        if (name === '') { setError('素材名称不能为空。'); return }
        setBusy('rename')
        try {
          await api('/assets/rename', { method: 'POST', body: JSON.stringify({ id: selected.id, name }) })
          await refresh()
          setRenaming(false)
          setError('')
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      const upload = async (file, forcedTab) => {
        if (!file) return
        const targetTab = forcedTab || tab
        setBusy('upload')
        setError('')
        try {
          const dataUrl = await readFileAsDataURL(file)
          const tags = targetTab === 'image' && tagFilter !== 'all' ? [tagFilter] : []
          const data = await api('/assets', { method: 'POST', body: JSON.stringify({ name: file.name, dataUrl, tags }) })
          await refresh()
          setTab(targetTab)
          if (data.asset) selectAsset(data.asset)
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
          if (fileRef.current) fileRef.current.value = ''
        }
      }

      const uploadRef = React.useRef(null)
      uploadRef.current = upload

      React.useEffect(() => {
        const handlePaste = (event) => {
          const target = event.target
          if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
          const items = event.clipboardData && event.clipboardData.items
          if (!items) return
          for (const item of Array.from(items)) {
            if (item.kind !== 'file' || !/^(image|video|audio)\//.test(item.type || '')) continue
            const file = item.getAsFile()
            if (!file) continue
            event.preventDefault()
            const pastedTab = file.type.indexOf('video/') === 0 ? 'video' : file.type.indexOf('audio/') === 0 ? 'audio' : 'image'
            if (uploadRef.current) uploadRef.current(file, pastedTab)
            break
          }
        }
        window.addEventListener('paste', handlePaste)
        return () => window.removeEventListener('paste', handlePaste)
      }, [])

      const useSelected = async () => {
        if (!selected) return
        const typed = link.trim()
        if (typed !== '' && !/^https:\/\//i.test(typed)) { setError('公网链接必须是 HTTPS 地址。'); return }
        setBusy('pick')
        setError('')
        try {
          let asset = selected
          if (typed !== '' && typed !== (asset.publicUrl || '')) {
            const data = await api('/assets/link', { method: 'POST', body: JSON.stringify({ id: asset.id, publicUrl: typed }) })
            asset = { ...asset, ...data.asset }
          }
          if (tab === 'image' && JSON.stringify(selectedTags) !== JSON.stringify(asset.tags || [])) {
            const data = await api('/assets/tags', { method: 'POST', body: JSON.stringify({ id: asset.id, tags: selectedTags }) })
            asset = { ...asset, ...data.asset }
          }
          props.onPick({
            type: asset.type,
            name: asset.name,
            url: (asset.publicUrl || '').trim(),
            previewUrl: asset.url,
            assetId: asset.id,
          })
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      const useUrl = () => {
        const value = url.trim()
        if (!/^https:\/\//i.test(value)) { setError('请粘贴公网 HTTPS 链接。'); return }
        let name = '链接素材'
        try {
          const parsed = new URL(value)
          const segment = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || '')
          if (segment !== '') name = segment
        } catch {
          // keep default name
        }
        props.onPick({ type: urlType, name, url: value, previewUrl: urlType === 'image' ? value : '', assetId: '' })
      }

      const removeSelected = async () => {
        if (!selected) return
        if (!window.confirm(`删除素材「${selected.name}」？`)) return
        setBusy('delete')
        setError('')
        try {
          await api(`/assets/${encodeURIComponent(selected.id)}`, { method: 'DELETE' })
          setSelectedId('')
          setLink('')
          setSelectedTags([])
          await refresh()
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      const toggleTag = (tag) => {
        setSelectedTags((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag])
      }

      const assetGrid = h('div', { className: 'vs-asset-grid', style: { marginTop: 10 } },
        visible.map((asset) => h('div', {
          key: asset.id,
          className: 'vs-asset-card' + (selectedId === asset.id ? ' selected' : ''),
          onClick: () => selectAsset(asset),
          title: asset.name,
        },
          h('div', {
            className: 'vs-asset-thumb',
            title: asset.type === 'image' ? '点击放大预览' : asset.type === 'video' ? '点击播放视频' : '点击试听音频',
            onClick: (event) => { event.stopPropagation(); setPreviewAsset(asset) },
          },
            asset.type === 'image' ? h('img', { src: asset.url, alt: asset.name }) : asset.type === 'video' ? icons.film(26) : icons.wave(26),
            h('span', { className: 'vs-asset-preview-hint' }, asset.type === 'image' ? '预览' : asset.type === 'video' ? '播放' : '试听'),
          ),
          h('div', { className: 'vs-asset-meta' },
            h('div', { className: 'vs-asset-name' }, asset.name),
            h('div', { className: 'vs-asset-sub' },
              h('span', {}, asset.type === 'image' ? '图片' : asset.type === 'video' ? '视频' : '音频'),
              h('span', { className: 'vs-asset-badge' + (asset.publicUrl ? ' ok' : '') }, asset.publicUrl ? '公网' : '本地'),
            ),
            Array.isArray(asset.tags) && asset.tags.length ? h('div', { className: 'vs-asset-tags' },
              asset.tags.map((tag) => h('span', { key: tag, className: 'vs-asset-tag' }, (ASSET_TAGS.find((item) => item.id === tag) || { label: tag }).label)),
            ) : null,
          ),
        )),
      )

      const characterGrid = h('div', { className: 'vs-char-pick-grid' },
        characters.map((character) => {
          const asset = assets.find((item) => item.id === character.assetId)
          return h('div', { key: character.id, className: 'vs-char-pick-card' },
            h('div', {
              className: 'vs-char-pick-avatar',
              title: character.imageUrl ? '点击查看人设图' : '',
              onClick: character.imageUrl ? () => setPreviewAsset({ type: 'image', name: character.name, url: character.imageUrl }) : undefined,
            },
              character.imageUrl ? h('img', { src: character.imageUrl, alt: character.name }) : icons.user(28),
            ),
            h('div', { className: 'vs-char-pick-info', title: character.description || '' },
              h('strong', {}, character.name),
              h('span', { className: 'vs-char-pick-status' }, character.assetId ? '人设图已上传' : '未上传人设图'),
            ),
            h('div', { className: 'vs-char-pick-actions' },
              h('button', {
                type: 'button',
                className: 'vs-btn vs-btn-ghost vs-btn-sm',
                onClick: () => { props.onInsert(`@${character.name} `); props.onClose && props.onClose() },
              }, '提及'),
              h('button', {
                type: 'button',
                className: 'vs-btn vs-btn-primary vs-btn-sm',
                disabled: !character.assetId,
                onClick: () => props.onPick({
                  type: 'image',
                  name: character.name,
                  url: (asset && asset.publicUrl) || '',
                  previewUrl: character.imageUrl || '',
                  assetId: character.assetId || '',
                }),
              }, '使用人设图'),
            ),
          )
        }),
      )

      const selectedPanel = selected ? h('div', { className: 'vs-asset-detail' },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          h('strong', { style: { fontSize: 12 } }, selected.name),
          h('span', { className: 'vs-count' }, selected.type === 'image' ? '图片' : selected.type === 'video' ? '视频' : '音频'),
          h('button', { type: 'button', className: 'vs-btn vs-btn-quiet vs-btn-sm', style: { marginLeft: 'auto' }, onClick: beginRename, disabled: busy !== '' }, '改名'),
          h('button', { type: 'button', className: 'vs-btn vs-btn-quiet vs-btn-sm', onClick: removeSelected, disabled: busy !== '' }, icons.trash(13), '删除'),
        ),
        renaming ? h('div', { className: 'vs-asset-rename' },
          h('input', {
            className: 'vs-input',
            value: nameDraft,
            maxLength: 80,
            autoFocus: true,
            onChange: (event) => setNameDraft(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Enter') saveName()
              if (event.key === 'Escape') setRenaming(false)
            },
          }),
          h('button', { type: 'button', className: 'vs-btn vs-btn-primary vs-btn-sm', onClick: saveName, disabled: busy === 'rename' }, busy === 'rename' ? '保存中…' : '保存'),
          h('button', { type: 'button', className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => setRenaming(false) }, '取消'),
        ) : null,
        tab === 'image' ? h(React.Fragment, null,
          h('div', { className: 'vs-label', style: { marginTop: 10 } }, h('span', {}, '图片标签'), h('span', { className: 'vs-count' }, selectedTags.length ? `已选 ${selectedTags.length}` : '可多选')),
          h('div', { className: 'vs-tag-row', style: { marginTop: 6 } },
            ASSET_TAGS.map((tag) => h('button', {
              key: tag.id,
              type: 'button',
              className: 'vs-tag-chip' + (selectedTags.includes(tag.id) ? ' active' : ''),
              onClick: () => toggleTag(tag.id),
            }, tag.label)),
          ),
        ) : null,
        h('div', { className: 'vs-label', style: { marginTop: 10 } }, h('span', {}, '公网 HTTPS 直链'), h('span', { className: 'vs-count' }, selected.publicUrl ? '已填写' : '未填写')),
        h('input', {
          className: 'vs-input',
          style: { marginTop: 5 },
          value: link,
          onChange: (event) => setLink(event.target.value),
          placeholder: 'https://…/file（模型服务商需要能访问）',
          spellCheck: false,
        }),
        h('div', { className: 'vs-note', style: { marginTop: 7 } }, '本地素材可直接加入参考；真正提交生成时，模型服务商需要能访问公网 HTTPS 直链。'),
      ) : null

      const mediaPreview = previewAsset ? h('div', {
        className: 'vs-media-viewer',
        onClick: () => setPreviewAsset(null),
      },
        h('div', { className: 'vs-media-viewer-card', onClick: (event) => event.stopPropagation() },
          h('div', { className: 'vs-media-viewer-head' },
            h('strong', null, previewAsset.name || '素材预览'),
            h('button', { type: 'button', className: 'vs-media-viewer-close', onClick: () => setPreviewAsset(null), title: '关闭预览' }, icons.close(16)),
          ),
          previewAsset.type === 'image'
            ? h('img', { className: 'vs-media-viewer-image', src: previewAsset.url, alt: previewAsset.name || '素材预览' })
            : previewAsset.type === 'video'
              ? h('video', { className: 'vs-media-viewer-video', src: previewAsset.url, controls: true, autoPlay: true, playsInline: true })
              : h('div', { className: 'vs-media-viewer-audio' },
                h('div', { className: 'vs-media-viewer-audio-icon' }, icons.wave(34)),
                h('audio', { src: previewAsset.url, controls: true, autoPlay: true }),
              ),
        ),
      ) : null

      return h(Overlay, {
        title: '参考素材库',
        subtitle: '角色 / 图片 / 视频 / 声音；图片可打标签筛选，支持 Ctrl+V 粘贴上传',
        wide: true,
        onClose: props.onClose,
        footer: [
          h('button', { key: 'cancel', className: 'vs-btn vs-btn-ghost', onClick: props.onClose }, '关闭'),
          isAssetTab ? h('button', { key: 'pick', className: 'vs-btn vs-btn-primary', onClick: useSelected, disabled: !selected || busy !== '' }, busy === 'pick' ? '应用中…' : '加入参考') : null,
        ],
      },
        error ? h('div', { className: 'vs-note error' }, error) : null,
        h('div', { className: 'vs-ref-lib-tabs' },
          tabs.map((item) => h('button', {
            key: item.id,
            type: 'button',
            className: 'vs-ref-lib-tab' + (tab === item.id ? ' active' : ''),
            onClick: () => { setTab(item.id); setSelectedId(''); setLink(''); setError('') },
          }, item.icon(14), item.label, h('span', { className: 'vs-count' }, item.id === 'character' ? characters.length : assets.filter((asset) => asset.type === item.id).length))),
        ),
        tab === 'character' ? h(React.Fragment, null,
          h('div', { className: 'vs-asset-toolbar', style: { marginTop: 12 } },
            h('button', { type: 'button', className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => { props.onClose && props.onClose(); props.onManageCharacters && props.onManageCharacters() } }, icons.user(14), '管理角色 / 上传人设图'),
            h('span', { className: 'vs-count', style: { marginLeft: 'auto' } }, `${characters.length} 个角色`),
          ),
          loading ? h('div', { className: 'vs-empty' }, '读取角色中…') : null,
          !loading && characters.length === 0 ? h('div', { className: 'vs-empty' }, '还没有角色，点「管理角色 / 上传人设图」创建。') : null,
          characterGrid,
        ) : h(React.Fragment, null,
          h('div', { className: 'vs-asset-toolbar', style: { marginTop: 12 } },
            h('label', { className: 'vs-btn vs-btn-ghost vs-btn-sm', style: { cursor: 'pointer' } },
              icons.upload(14),
              busy === 'upload' ? '上传中…' : '上传素材',
              h('input', {
                ref: fileRef,
                type: 'file',
                accept: tab === 'image' ? 'image/*' : tab === 'video' ? 'video/*' : 'audio/*',
                style: { display: 'none' },
                onChange: (event) => upload(event.target.files && event.target.files[0]),
              }),
            ),
            h('button', { type: 'button', className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => api('/open-folder', { method: 'POST' }).then((data) => setDir(data.dir)).catch((err) => setError(err.message)) }, icons.folder(14), '打开目录'),
            h('input', { className: 'vs-input', style: { width: 180, height: 30, fontSize: 11 }, placeholder: '搜索素材…', value: query, onChange: (event) => setQuery(event.target.value) }),
            h('span', { className: 'vs-count', style: { marginLeft: 'auto' } }, `${assets.filter((asset) => asset.type === tab).length} 个素材`),
          ),
          tab === 'image' ? h('div', { className: 'vs-tag-row', style: { marginTop: 9 } },
            h('button', { type: 'button', className: 'vs-tag-chip' + (tagFilter === 'all' ? ' active' : ''), onClick: () => setTagFilter('all') }, '全部'),
            ASSET_TAGS.map((tag) => h('button', { key: tag.id, type: 'button', className: 'vs-tag-chip' + (tagFilter === tag.id ? ' active' : ''), onClick: () => setTagFilter(tag.id) }, tag.label)),
          ) : null,
          h('div', { className: 'vs-asset-toolbar', style: { marginTop: 9 } },
            h('input', {
              className: 'vs-input',
              style: { flex: '1 1 260px', height: 30, fontSize: 11 },
              placeholder: '或直接粘贴公网 HTTPS 直链使用…',
              value: url,
              onChange: (event) => setUrl(event.target.value),
              spellCheck: false,
            }),
            h('select', { className: 'vs-select', style: { width: 92, height: 30, fontSize: 11 }, value: urlType, onChange: (event) => setUrlType(event.target.value) },
              h('option', { value: 'image' }, '图片'),
              h('option', { value: 'video' }, '视频'),
              h('option', { value: 'audio' }, '音频'),
            ),
            h('button', { type: 'button', className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: useUrl }, '使用链接'),
          ),
          loading ? h('div', { className: 'vs-empty' }, '读取素材中…') : null,
          !loading && visible.length === 0 ? h('div', { className: 'vs-empty' }, '当前分类还没有素材，点「上传素材」导入。') : null,
          assetGrid,
          selectedPanel,
        ),
        dir ? h('div', { className: 'vs-count', style: { marginTop: 10 } }, `目录：${dir}`) : null,
        mediaPreview,
      )
    }

    const CUSTOM_PROMPTS_KEY = 'dsh-video-studio:custom-prompts'

    function loadCustomPrompts() {
      try {
        const raw = window.localStorage.getItem(CUSTOM_PROMPTS_KEY) || ''
        const list = JSON.parse(raw)
        if (!Array.isArray(list)) return []
        return list
          .filter((item) => item && typeof item.title === 'string' && typeof item.prompt === 'string' && item.title.trim() && item.prompt.trim())
          .slice(0, 100)
      } catch {
        return []
      }
    }

    function saveCustomPrompts(list) {
      try {
        window.localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(list))
      } catch {
        // localStorage 不可用时，本次会话内的新增仍可用
      }
    }

    function PromptLibraryModal(props) {
      const [category, setCategory] = React.useState(PROMPT_LIBRARY[0] ? PROMPT_LIBRARY[0].id : 'custom')
      const [customPrompts, setCustomPrompts] = React.useState(loadCustomPrompts)
      const [adding, setAdding] = React.useState(false)
      const [newTitle, setNewTitle] = React.useState('')
      const [newPrompt, setNewPrompt] = React.useState('')
      const [formError, setFormError] = React.useState('')
      const group = PROMPT_LIBRARY.find((item) => item.id === category)
      const categories = PROMPT_LIBRARY.concat([{ id: 'custom', label: '自定义' }])
      const commitCustom = (next) => {
        setCustomPrompts(next)
        saveCustomPrompts(next)
      }
      const addCustom = () => {
        const title = newTitle.trim()
        const prompt = newPrompt.trim()
        if (title === '') { setFormError('请填写标题。'); return }
        if (prompt === '') { setFormError('请填写提示词内容。'); return }
        if (customPrompts.length >= 100) { setFormError('最多保存 100 条自定义提示词。'); return }
        commitCustom([{
          id: 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
          title: title.slice(0, 40),
          prompt: prompt.slice(0, 2000),
        }].concat(customPrompts))
        setAdding(false)
        setNewTitle('')
        setNewPrompt('')
        setFormError('')
      }
      const removeCustom = (id, event) => {
        event.stopPropagation()
        commitCustom(customPrompts.filter((item) => item.id !== id))
      }
      return h(Overlay, {
        title: '提示词库',
        subtitle: '镜头运动、光影、动作与场景，点击即可追加到提示词；也可以在自定义里保存自己的常用模板。',
        wide: true,
        onClose: props.onClose,
        footer: [h('button', { key: 'close', className: 'vs-btn vs-btn-ghost', onClick: props.onClose }, '关闭')],
      },
        h('div', { className: 'vs-prompt-layout' },
          h('div', { className: 'vs-prompt-cats' },
            categories.map((item) => h('button', {
              key: item.id,
              type: 'button',
              className: 'vs-prompt-cat' + (category === item.id ? ' active' : ''),
              onClick: () => { setCategory(item.id); setAdding(false); setFormError('') },
            }, item.label)),
          ),
          category === 'custom'
            ? h('div', { className: 'vs-prompt-custom' },
                h('div', { className: 'vs-prompt-custom-head' },
                  h('div', {},
                    h('strong', {}, '我的提示词'),
                    h('span', {}, ' ' + customPrompts.length + ' 条'),
                  ),
                  h('button', {
                    type: 'button',
                    className: 'vs-btn vs-btn-primary vs-btn-sm',
                    onClick: () => { setAdding(!adding); setFormError('') },
                  }, adding ? '收起' : '添加提示词'),
                ),
                adding ? h('div', { className: 'vs-prompt-add-form' },
                  h('div', { className: 'vs-field' },
                    h('label', { className: 'vs-label' }, '标题'),
                    h('input', {
                      className: 'vs-input',
                      value: newTitle,
                      placeholder: '例如：雨夜古巷',
                      maxLength: 40,
                      onChange: (event) => setNewTitle(event.target.value),
                    }),
                  ),
                  h('div', { className: 'vs-field' },
                    h('label', { className: 'vs-label' }, '提示词'),
                    h('textarea', {
                      className: 'vs-textarea',
                      value: newPrompt,
                      placeholder: '写下可复用的镜头、光影、动作或场景描述…',
                      maxLength: 2000,
                      rows: 4,
                      onChange: (event) => setNewPrompt(event.target.value),
                    }),
                  ),
                  formError ? h('div', { className: 'vs-form-error' }, formError) : null,
                  h('div', { className: 'vs-prompt-form-actions' },
                    h('button', {
                      type: 'button',
                      className: 'vs-btn vs-btn-ghost vs-btn-sm',
                      onClick: () => { setAdding(false); setFormError('') },
                    }, '取消'),
                    h('button', {
                      type: 'button',
                      className: 'vs-btn vs-btn-primary vs-btn-sm',
                      onClick: addCustom,
                    }, '保存提示词'),
                  ),
                ) : null,
                customPrompts.length
                  ? h('div', { className: 'vs-prompt-items' },
                      customPrompts.map((item) => h('div', { key: item.id, className: 'vs-prompt-item' },
                        h('div', { className: 'vs-prompt-item-head' },
                          h('strong', {}, item.title),
                          h('button', {
                            type: 'button',
                            className: 'vs-prompt-remove',
                            title: '删除这条提示词',
                            onClick: (event) => removeCustom(item.id, event),
                          }, icons.trash(13)),
                        ),
                        h('p', {}, item.prompt),
                        h('button', {
                          type: 'button',
                          className: 'vs-btn vs-btn-primary vs-btn-sm',
                          onClick: () => { props.onUse(item.prompt); props.onClose() },
                        }, '填入提示词'),
                      )),
                    )
                  : !adding
                    ? h('div', { className: 'vs-prompt-empty' },
                        h('strong', {}, '还没有自定义提示词'),
                        h('p', {}, '点击右上角「添加提示词」，把你常用的镜头、光影、动作或场景模板存下来。'),
                      )
                    : null,
              )
            : group ? h('div', { className: 'vs-prompt-items' },
                group.items.map((item) => h('div', { key: item.title, className: 'vs-prompt-item' },
                  h('strong', {}, item.title),
                  h('p', {}, item.prompt),
                  h('button', {
                    type: 'button',
                    className: 'vs-btn vs-btn-primary vs-btn-sm',
                    onClick: () => { props.onUse(item.prompt); props.onClose() },
                  }, '填入提示词'),
                )),
              ) : null,
        ),
      )
    }

    function PresetModal(props) {
      const group = props.group
      if (!group) return null
      return h(Overlay, {
        title: `${group.label}案例`,
        subtitle: `点击一张${group.label}案例直接套用，也可以先关闭再慢慢挑。`,
        wide: true,
        onClose: props.onClose,
        footer: [
          props.value ? h('button', {
            key: 'clear',
            className: 'vs-btn vs-btn-quiet',
            onClick: () => { props.onSelect(''); props.onClose() },
          }, '不使用预设') : null,
          h('button', { key: 'close', className: 'vs-btn vs-btn-ghost', onClick: props.onClose }, '关闭'),
        ].filter(Boolean),
      },
        h('div', { className: 'vs-preset-gallery' },
          group.options.map((option) => h('button', {
            key: option.id,
            type: 'button',
            className: 'vs-preset-card' + (props.value === option.id ? ' active' : ''),
            onClick: () => { props.onSelect(option.id); props.onClose() },
          },
            h('div', { className: 'vs-preset-visual' },
              h('img', { src: `/video-studio/presets/${group.id}-${option.id}.webp`, alt: option.label, loading: 'lazy' }),
              group.id === 'color' ? h('div', { className: 'vs-preset-colors' },
                (String(option.prompt || '').match(/#[0-9a-f]{6}/ig) || []).slice(0, 5).map((hex, index) => h('span', { key: hex + index, style: { background: hex } })),
              ) : null,
              props.value === option.id ? h('span', { className: 'vs-preset-check' }, icons.check(12)) : null,
            ),
            h('div', { className: 'vs-preset-card-body' },
              h('strong', {}, option.label),
              h('p', {}, option.desc),
              h('span', { className: 'vs-preset-tag' }, props.value === option.id ? '已选择' : '点击套用'),
            ),
          )),
        ),
      )
    }

    function CameraModal(props) {
      const initial = props.value || CAMERA_DEFAULTS
      const [cameraIdx, setCameraIdx] = React.useState(() => Math.max(0, CAMERA_PROFILES.findIndex((item) => item.id === initial.camera)))
      const [lensIdx, setLensIdx] = React.useState(() => Math.max(0, LENS_PROFILES.findIndex((item) => item.id === initial.lens)))
      const [focal, setFocal] = React.useState(initial.focal)
      const [aperture, setAperture] = React.useState(initial.aperture)
      const camera = CAMERA_PROFILES[cameraIdx] || CAMERA_PROFILES[0]
      const lens = LENS_PROFILES[lensIdx] || LENS_PROFILES[0]
      const cycle = (value, delta, list) => {
        const index = Math.max(0, list.indexOf(value))
        return list[(index + delta + list.length) % list.length]
      }
      const summary = `${camera.label} · ${lens.label} · ${focal}mm · f/${aperture}`
      return h(Overlay, {
        title: '相机控制',
        subtitle: '四列卡片切换机身、镜头、焦段与光圈；选择只在生成时合并，不写入提示词框。',
        wide: true,
        onClose: props.onClose,
        footer: [
          h('button', { key: 'cancel', className: 'vs-btn vs-btn-ghost', onClick: props.onClose }, '取消'),
          h('button', {
            key: 'insert',
            className: 'vs-btn vs-btn-primary',
            onClick: () => { props.onSelect({ camera: camera.id, lens: lens.id, focal, aperture }); props.onClose() },
          }, icons.check(14), '应用相机'),
        ],
      },
        h('div', { className: 'vs-camera-grid' },
          h('div', { className: 'vs-camera-col' },
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setCameraIdx((current) => (current - 1 + CAMERA_PROFILES.length) % CAMERA_PROFILES.length), 'aria-label': '上一台机身' }, icons.chevronUp(14)),
            h('div', { className: 'vs-camera-card' },
              h('span', { className: 'vs-camera-card-label' }, '机身'),
              h('div', { className: 'vs-camera-visual' }, h(CameraBodyGlyph, { variant: cameraIdx })),
              h('strong', { className: 'vs-camera-caption' }, camera.label),
              h('span', { className: 'vs-camera-sub' }, camera.short),
            ),
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setCameraIdx((current) => (current + 1) % CAMERA_PROFILES.length), 'aria-label': '下一台机身' }, icons.chevronDown(14)),
          ),
          h('div', { className: 'vs-camera-col' },
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setLensIdx((current) => (current - 1 + LENS_PROFILES.length) % LENS_PROFILES.length), 'aria-label': '上一支镜头' }, icons.chevronUp(14)),
            h('div', { className: 'vs-camera-card' },
              h('span', { className: 'vs-camera-card-label' }, '镜头'),
              h('div', { className: 'vs-camera-visual' }, h(LensGlyph, { rings: lens.id.startsWith('anamorphic') ? 4 : 3 })),
              h('strong', { className: 'vs-camera-caption' }, lens.label),
              h('span', { className: 'vs-camera-sub' }, lens.short),
            ),
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setLensIdx((current) => (current + 1) % LENS_PROFILES.length), 'aria-label': '下一支镜头' }, icons.chevronDown(14)),
          ),
          h('div', { className: 'vs-camera-col' },
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setFocal((current) => cycle(current, -1, CAMERA_FOCALS)), 'aria-label': '上一个焦段' }, icons.chevronUp(14)),
            h('div', { className: 'vs-camera-card' },
              h('span', { className: 'vs-camera-card-label' }, '焦段'),
              h('div', { className: 'vs-camera-visual vs-camera-number' }, h('b', {}, focal), h('span', {}, 'mm')),
              h('strong', { className: 'vs-camera-caption' }, focalLabel(focal)),
              h('span', { className: 'vs-camera-sub' }, '空间压缩与透视'),
            ),
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setFocal((current) => cycle(current, 1, CAMERA_FOCALS)), 'aria-label': '下一个焦段' }, icons.chevronDown(14)),
          ),
          h('div', { className: 'vs-camera-col' },
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setAperture((current) => cycle(current, -1, CAMERA_APERTURES)), 'aria-label': '上一个光圈' }, icons.chevronUp(14)),
            h('div', { className: 'vs-camera-card' },
              h('span', { className: 'vs-camera-card-label' }, '光圈'),
              h('div', { className: 'vs-camera-visual vs-camera-number' }, h('b', {}, `f/${aperture}`), h('span', {}, 'aperture')),
              h('strong', { className: 'vs-camera-caption' }, apertureLabel(aperture)),
              h('span', { className: 'vs-camera-sub' }, '景深与虚化'),
            ),
            h('button', { type: 'button', className: 'vs-camera-arrow', onClick: () => setAperture((current) => cycle(current, 1, CAMERA_APERTURES)), 'aria-label': '下一个光圈' }, icons.chevronDown(14)),
          ),
        ),
        h('div', { className: 'vs-camera-summary' },
          h('span', {}, '当前配置'),
          h('strong', {}, summary),
        ),
      )
    }

    function CharacterModal(props) {
      const [characters, setCharacters] = React.useState(Array.isArray(props.characters) ? props.characters : [])
      const [assets, setAssets] = React.useState(Array.isArray(props.assets) ? props.assets : [])
      const [name, setName] = React.useState('')
      const [description, setDescription] = React.useState('')
      const [assetId, setAssetId] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')

      const refresh = React.useCallback(async () => {
        try {
          const [charData, assetData] = await Promise.all([api('/characters'), api('/assets?type=image')])
          setCharacters(charData.characters || [])
          setAssets(assetData.assets || [])
        } catch (err) {
          setError(err.message)
        }
      }, [])

      React.useEffect(() => { refresh() }, [refresh])

      const selectedAsset = assets.find((asset) => asset.id === assetId) || null

      const uploadSetting = async (file) => {
        if (!file) return
        setBusy('upload')
        setError('')
        try {
          const dataUrl = await readFileAsDataURL(file)
          const data = await api('/assets', { method: 'POST', body: JSON.stringify({ name: file.name, dataUrl }) })
          setAssets((current) => [data.asset, ...current.filter((item) => item.id !== data.asset.id)])
          setAssetId(data.asset.id)
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      const save = async () => {
        if (name.trim() === '') { setError('先给角色起个名字。'); return }
        setBusy('save')
        setError('')
        try {
          await api('/characters', { method: 'POST', body: JSON.stringify({ name: name.trim(), description: description.trim(), assetId }) })
          setName('')
          setDescription('')
          setAssetId('')
          await refresh()
          if (props.onChanged) props.onChanged()
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      const remove = async (character) => {
        if (!window.confirm(`删除角色「${character.name}」？`)) return
        setBusy(character.id)
        setError('')
        try {
          await api(`/characters/${encodeURIComponent(character.id)}`, { method: 'DELETE' })
          await refresh()
          if (props.onChanged) props.onChanged()
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy('')
        }
      }

      return h(Overlay, {
        title: '角色库',
        subtitle: '每个角色上传一张人设图（设定图/三视图/全身参考），会自动进入提示词的 @ 提及列表',
        wide: true,
        onClose: props.onClose,
        footer: [h('button', { key: 'close', className: 'vs-btn vs-btn-ghost', onClick: props.onClose }, '关闭')],
      },
        error ? h('div', { className: 'vs-note error' }, error) : null,
        h('div', { className: 'vs-char-layout', style: { marginTop: error ? 10 : 0 } },
          h('div', {},
            h('div', { className: 'vs-label' }, h('span', {}, '已有角色'), h('span', { className: 'vs-count' }, `${characters.length} 个`)),
            characters.length === 0
              ? h('div', { className: 'vs-empty', style: { marginTop: 8 } }, '还没有角色，先在右侧上传一张人设图。')
              : h('div', { className: 'vs-char-list', style: { marginTop: 8 } },
                characters.map((character) => h('div', { key: character.id, className: 'vs-char-item' },
                  h('div', { className: 'vs-char-setting' }, character.imageUrl ? h('img', { src: character.imageUrl, alt: `${character.name} 人设图` }) : icons.user(20)),
                  h('div', { className: 'vs-char-info' },
                    h('div', { className: 'vs-char-name' }, character.name),
                    h('div', { className: 'vs-char-desc' }, character.description || '无描述'),
                    h('div', { className: 'vs-char-kind' }, character.imageUrl ? '人设图已上传' : '未上传人设图'),
                  ),
                  h('button', { type: 'button', className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => { props.onInsert(`@${character.name} `); props.onClose() } }, '提及'),
                  h('button', { type: 'button', className: 'vs-btn vs-btn-quiet vs-btn-sm', onClick: () => remove(character), disabled: busy !== '' }, icons.trash(13)),
                )),
              ),
          ),
          h('div', { className: 'vs-char-form' },
            h('div', { className: 'vs-label' }, h('span', {}, '新增角色'), h('span', { className: 'vs-count' }, '人设图 + 名字')),
            h('div', { className: 'vs-char-setting-preview' + (selectedAsset ? ' filled' : '') },
              selectedAsset
                ? h('img', { src: selectedAsset.url, alt: '人设图预览' })
                : h('div', { className: 'vs-char-setting-empty' }, icons.image(24), h('strong', {}, '人设图'), h('span', {}, '设定图 / 三视图 / 全身参考')),
              h('label', { className: 'vs-btn vs-btn-ghost vs-btn-sm vs-char-upload' },
                busy === 'upload' ? '上传中…' : selectedAsset ? '更换人设图' : '上传人设图',
                h('input', {
                  type: 'file',
                  accept: 'image/*',
                  style: { display: 'none' },
                  onChange: (event) => { uploadSetting(event.target.files && event.target.files[0]); event.target.value = '' },
                  disabled: busy !== '',
                }),
              ),
            ),
            h('div', { className: 'vs-field', style: { marginTop: 9 } },
              h('label', { className: 'vs-label' }, h('span', {}, '名字')),
              h('input', { className: 'vs-input', value: name, onChange: (event) => setName(event.target.value), placeholder: '例如：白衣剑客' }),
            ),
            h('div', { className: 'vs-field', style: { marginTop: 9 } },
              h('label', { className: 'vs-label' }, h('span', {}, '描述')),
              h('textarea', { className: 'vs-textarea', style: { minHeight: 66, fontSize: 11 }, value: description, onChange: (event) => setDescription(event.target.value), placeholder: '外貌、服装、气质、标志性道具…' }),
            ),
            h('div', { className: 'vs-field', style: { marginTop: 9 } },
              h('label', { className: 'vs-label' }, h('span', {}, '从素材库选择')),
              h('select', { className: 'vs-select', value: assetId, onChange: (event) => setAssetId(event.target.value) },
                h('option', { value: '' }, '不设置'),
                assets.map((asset) => h('option', { key: asset.id, value: asset.id }, asset.name)),
              ),
            ),
            h('button', { type: 'button', className: 'vs-btn vs-btn-primary', style: { marginTop: 12, width: '100%' }, onClick: save, disabled: busy !== '' }, busy === 'save' ? '保存中…' : '保存角色'),
          ),
        ),
      )
    }

    class PluginErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error) {
        if (typeof console !== 'undefined') console.error('[video-studio]', error)
      }
      render() {
        if (this.state.error) {
          return h('div', { className: 'vs-page' },
            h('div', { className: 'vs-shell' },
              h('div', { className: 'vs-card', style: { marginTop: 40, padding: 28 } },
                h('h2', { className: 'vs-title', style: { fontSize: 18 } }, '视频工作台加载出错了'),
                h('p', { className: 'vs-sub' }, String(this.state.error && this.state.error.message || this.state.error)),
                h('button', { className: 'vs-btn vs-btn-primary', style: { marginTop: 14 }, onClick: () => this.setState({ error: null }) }, '重试'),
              ),
            ),
          )
        }
        return this.props.children
      }
    }

    function StudioIcon(props) {
      const size = props && Number(props.size) ? Number(props.size) : 18
      return h('span', { className: 'vs-sidebar-icon', style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' } }, icons.logo(size))
    }

    function StudioPage() {
      const [status, setStatus] = React.useState(null)
      const [sniffing, setSniffing] = React.useState(false)
      const [loadError, setLoadError] = React.useState('')
      const [theme, setTheme] = React.useState('auto')
      const [night, setNight] = React.useState(false)
      const [settingsOpen, setSettingsOpen] = React.useState(false)
      const [modelId, setModelId] = React.useState('')
      const [mode, setMode] = React.useState('image')
      const [ratio, setRatio] = React.useState('16:9')
      const [resolution, setResolution] = React.useState('720p')
      const [duration, setDuration] = React.useState(5)
      const [prompt, setPrompt] = React.useState('')
      const [references, setReferences] = React.useState([])
      const [presetSelection, setPresetSelection] = React.useState({})
      const [presetGroup, setPresetGroup] = React.useState('')
      const [presetTab, setPresetTab] = React.useState('style')
      const [cameraSelection, setCameraSelection] = React.useState(null)
      const [paramsOpen, setParamsOpen] = React.useState(false)
      const [promptLibOpen, setPromptLibOpen] = React.useState(false)
      const [cameraOpen, setCameraOpen] = React.useState(false)
      const [characterOpen, setCharacterOpen] = React.useState(false)
      const [picker, setPicker] = React.useState(null)
      const [characters, setCharacters] = React.useState([])
      const [assets, setAssets] = React.useState([])
      const [mention, setMention] = React.useState({ open: false, query: '', index: 0 })
      const [mentionPos, setMentionPos] = React.useState({ left: 12, top: 38 })
      const [generateAudio, setGenerateAudio] = React.useState(true)
      const [watermark, setWatermark] = React.useState(false)
      const [seed, setSeed] = React.useState('')
      const [history, setHistory] = React.useState([])
      const [deletingHistoryId, setDeletingHistoryId] = React.useState('')
      const [activeJob, setActiveJob] = React.useState(null)
      const [submitting, setSubmitting] = React.useState(false)
      const [toast, setToast] = React.useState('')
      const [update, setUpdate] = React.useState({ state: 'idle', currentVersion: '', latestVersion: '', message: '', releaseUrl: '', canUpdate: false })
      const [contextMenu, setContextMenu] = React.useState(null)
      const toastTimer = React.useRef(0)
      const promptRef = React.useRef(null)
      const paramsRef = React.useRef(null)
      const directUploadRef = React.useRef(null)
      const directUploadIndex = React.useRef(-1)

      const model = modelOf(status, modelId)
      const availableModels = status && Array.isArray(status.models)
        ? status.models.filter((item) => !Array.isArray(item.providers) || item.providers.includes(status.provider && status.provider.id))
        : []
      const configuredProviders = status && Array.isArray(status.providers)
        ? status.providers.filter((item) => item.implemented && item.hasKey)
        : []
      const settings = status ? status.settings : null
      const provider = status ? status.provider : null
      const modelReady = !!model

      const showToast = React.useCallback((text) => {
        setToast(text)
        if (toastTimer.current) window.clearTimeout(toastTimer.current)
        toastTimer.current = window.setTimeout(() => setToast(''), 3200)
      }, [])

      const copyText = React.useCallback(async (text, okMessage) => {
        const value = String(text == null ? '' : text)
        if (!value) {
          showToast('没有可复制的内容')
          return
        }
        let copied = false
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value)
            copied = true
          }
        } catch {}
        if (!copied) {
          try {
            const helper = document.createElement('textarea')
            helper.value = value
            helper.setAttribute('readonly', '')
            helper.style.position = 'fixed'
            helper.style.left = '-9999px'
            document.body.appendChild(helper)
            helper.select()
            copied = document.execCommand('copy')
            document.body.removeChild(helper)
          } catch {}
        }
        showToast(copied ? (okMessage || '已复制') : '复制失败，请手动选择复制')
      }, [showToast])

      const copyVideo = React.useCallback(async (job) => {
        setContextMenu(null)
        const url = (job && job.videoUrl) || ''
        if (!url) {
          showToast('没有可复制的视频')
          return
        }
        const absoluteUrl = new URL(url, window.location.href).href
        const localFile = (job && job.localFile) || ''
        if (localFile) {
          try {
            const copied = await fetch(`/video-studio/outputs/${encodeURIComponent(localFile)}/clipboard`, { method: 'POST' })
            if (copied.ok) {
              showToast('视频文件已复制，可直接粘贴发送')
              return
            }
          } catch {}
        }
        try {
          if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) {
            throw new Error('当前浏览器不支持复制视频文件')
          }
          const response = await fetch(absoluteUrl, { credentials: 'same-origin' })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const blob = await response.blob()
          const type = blob.type || 'video/mp4'
          await navigator.clipboard.write([new window.ClipboardItem({ [type]: blob })])
          showToast('视频已复制，可直接粘贴发送')
        } catch (error) {
          const localPath = (job && job.localPath) || ''
          await copyText(localPath || absoluteUrl, localPath ? '当前浏览器不支持直接复制视频文件，已复制本地路径' : '当前浏览器不支持复制视频文件，已复制视频地址')
        }
      }, [copyText, showToast])

      const openVideoMenu = React.useCallback((event, job) => {
        event.preventDefault()
        event.stopPropagation()
        const width = 196
        const height = 96
        setContextMenu({
          x: Math.max(8, Math.min(event.clientX, window.innerWidth - width - 8)),
          y: Math.max(8, Math.min(event.clientY, window.innerHeight - height - 8)),
          kind: 'video',
          url: (job && job.videoUrl) || '',
          localFile: (job && job.localFile) || '',
          localPath: (job && job.localPath) || '',
          text: (job && job.prompt) || '',
        })
      }, [])

      const openPromptMenu = React.useCallback((event) => {
        event.preventDefault()
        event.stopPropagation()
        const target = event.currentTarget
        const selected = target && typeof target.selectionStart === 'number' && typeof target.selectionEnd === 'number'
          ? target.value.slice(target.selectionStart, target.selectionEnd)
          : ''
        const width = 196
        const height = 64
        setContextMenu({
          x: Math.max(8, Math.min(event.clientX, window.innerWidth - width - 8)),
          y: Math.max(8, Math.min(event.clientY, window.innerHeight - height - 8)),
          kind: 'prompt',
          url: '',
          text: selected || prompt,
        })
      }, [prompt])

      React.useEffect(() => {
        if (!contextMenu) return undefined
        const close = () => setContextMenu(null)
        const onKey = (event) => { if (event.key === 'Escape') setContextMenu(null) }
        window.addEventListener('click', close)
        window.addEventListener('scroll', close, true)
        window.addEventListener('resize', close)
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('click', close)
          window.removeEventListener('scroll', close, true)
          window.removeEventListener('resize', close)
          window.removeEventListener('keydown', onKey)
        }
      }, [contextMenu])

      const refreshStatus = React.useCallback(async () => {
        const data = await api('/status')
        setStatus(data)
        setModelId((current) => {
          const next = modelOf(data, current || data.settings.defaultModel)
          return next ? next.id : ''
        })
        return data
      }, [])

      const switchProvider = React.useCallback(async (nextId) => {
        if (!status || !Array.isArray(status.providers)) return
        if (status.provider && status.provider.id === nextId) return
        const next = status.providers.find((item) => item.id === nextId && item.implemented)
        if (!next) return
        const nextModels = (status.models || []).filter((item) => !Array.isArray(item.providers) || item.providers.includes(nextId))
        try {
          await api('/settings', {
            method: 'POST',
            body: JSON.stringify({
              provider: nextId,
              baseUrl: next.baseUrl || next.defaultBaseUrl || '',
              defaultModel: nextModels[0] ? nextModels[0].id : '',
            }),
          })
          await refreshStatus()
          showToast(`已切换到 ${next.shortLabel || next.label}`)
        } catch (error) {
          showToast(error.message)
        }
      }, [status, refreshStatus, showToast])

      const refreshHistory = React.useCallback(async () => {
        const data = await api('/history')
        setHistory(data.jobs || [])
        return data.jobs || []
      }, [])

      const sniffModels = React.useCallback(async () => {
        setSniffing(true)
        try {
          const data = await api('/models?refresh=1')
          const nextModels = Array.isArray(data.models) ? data.models : []
          const nextStatus = status ? { ...status, models: nextModels } : status
          setStatus((current) => current ? { ...current, models: nextModels } : current)
          setModelId((current) => {
            const next = modelOf(nextStatus, current)
            return next ? next.id : current
          })
          const discovered = nextModels.filter((item) => item.note === '模型嗅探自动发现').length
          showToast(`已嗅探模型：${nextModels.length} 个${discovered ? `，其中 ${discovered} 个为发现模型` : ''}`)
        } catch (error) {
          showToast(error.message)
        } finally {
          setSniffing(false)
        }
      }, [status, showToast])

      const checkUpdate = React.useCallback(async () => {
        setUpdate({ state: 'checking', currentVersion: '', latestVersion: '', message: '正在检查 GitHub 版本…', releaseUrl: '', canUpdate: false })
        try {
          const data = await api('/update/check')
          const value = data.value || {}
          setUpdate({
            state: value.hasUpdate ? 'available' : 'current',
            currentVersion: value.currentVersion || '',
            latestVersion: value.latestVersion || '',
            message: value.hasUpdate
              ? `发现新版本 v${value.latestVersion}（当前 v${value.currentVersion}）`
              : `已是最新版本 v${value.currentVersion}`,
            releaseUrl: value.releaseUrl || '',
            canUpdate: value.canUpdate === true,
          })
        } catch (error) {
          setUpdate({ state: 'error', currentVersion: '', latestVersion: '', message: error instanceof Error ? error.message : String(error), releaseUrl: '', canUpdate: false })
        }
      }, [])

      const applyUpdate = React.useCallback(async () => {
        setUpdate((previous) => ({ ...previous, state: 'updating', message: '正在执行 git pull…' }))
        try {
          const data = await api('/update/apply', { method: 'POST' })
          const value = data.value || {}
          setUpdate({
            state: value.updated ? 'updated' : 'current',
            currentVersion: value.currentVersion || '',
            latestVersion: value.latestVersion || '',
            message: value.message || (value.updated ? '更新完成，重启 DSH 后生效。' : '已是最新版本。'),
            releaseUrl: value.releaseUrl || '',
            canUpdate: value.canUpdate !== false,
          })
        } catch (error) {
          setUpdate((previous) => ({ ...previous, state: 'error', message: error instanceof Error ? error.message : String(error) }))
        }
      }, [])

      const onUpdateClick = () => {
        if (update.state === 'available') {
          if (update.canUpdate) applyUpdate()
          else if (update.releaseUrl) window.open(update.releaseUrl, '_blank', 'noopener')
          return
        }
        if (update.state !== 'checking' && update.state !== 'updating') checkUpdate()
      }

      const refreshCharacters = React.useCallback(async () => {
        const data = await api('/characters')
        setCharacters(data.characters || [])
      }, [])

      const refreshAssets = React.useCallback(async () => {
        const data = await api('/assets')
        setAssets(data.assets || [])
      }, [])

      const deleteHistory = React.useCallback(async (job) => {
        if (!job || !job.id || deletingHistoryId !== '') return
        if (!window.confirm('删除这条生成记录？会同时删除本地视频文件，且不可恢复。')) return
        setDeletingHistoryId(job.id)
        try {
          await api(`/history/${encodeURIComponent(job.id)}`, { method: 'DELETE' })
          setHistory((current) => current.filter((item) => item.id !== job.id))
          setActiveJob((current) => (current && current.id === job.id ? null : current))
        } catch (error) {
          showToast(error.message)
        } finally {
          setDeletingHistoryId('')
        }
      }, [deletingHistoryId, showToast])

      React.useEffect(() => {
        let alive = true
        ;(async () => {
          try {
            const data = await api('/status')
            if (!alive) return
            setStatus(data)
            setTheme(data.settings.theme || 'auto')
            const initialModel = modelOf(data, data.settings.defaultModel)
            setModelId(initialModel ? initialModel.id : '')
            const defaults = defaultSettingsFor(initialModel)
            setRatio(defaults.ratio)
            setResolution(defaults.resolution)
            setDuration(defaults.duration)
          } catch (error) {
            if (alive) setLoadError(error.message)
          }
        })()
        refreshHistory().catch(() => {})
        refreshCharacters().catch(() => {})
        refreshAssets().catch(() => {})
        return () => { alive = false }
      }, [refreshHistory, refreshCharacters, refreshAssets])

      React.useEffect(() => {
        if (!model) return
        setRatio((current) => (model.ratios.includes(current) ? current : model.ratios[0]))
        setResolution((current) => (model.resolutions.includes(current) ? current : model.resolutions[0]))
        setDuration((current) => (model.durations.includes(Number(current)) ? Number(current) : model.durations[0]))
        if (model.maxImages === 0) setMode('text')
        if (model.maxImages === 0) setReferences([])
      }, [model && model.id])

      React.useEffect(() => {
        if (theme !== 'auto') { setNight(false); return undefined }
        const media = window.matchMedia('(prefers-color-scheme: dark)')
        const apply = () => setNight(!!media.matches)
        apply()
        if (media.addEventListener) media.addEventListener('change', apply)
        else if (media.addListener) media.addListener(apply)
        return () => {
          if (media.removeEventListener) media.removeEventListener('change', apply)
          else if (media.removeListener) media.removeListener(apply)
        }
      }, [theme])

      React.useEffect(() => {
        if (!paramsOpen) return undefined
        const onPointerDown = (event) => {
          if (paramsRef.current && !paramsRef.current.contains(event.target)) setParamsOpen(false)
        }
        document.addEventListener('mousedown', onPointerDown)
        return () => document.removeEventListener('mousedown', onPointerDown)
      }, [paramsOpen])

      const pendingIds = history
        .filter((job) => ['submitting', 'queued', 'running'].includes(job.status))
        .map((job) => `${job.id}:${job.status}`)
        .join('|')
      React.useEffect(() => {
        if (pendingIds === '') return undefined
        let disposed = false
        const tick = async () => {
          const pending = history.filter((job) => ['submitting', 'queued', 'running'].includes(job.status))
          await Promise.all(pending.map(async (job) => {
            try {
              const data = await api(`/jobs/${encodeURIComponent(job.id)}`)
              if (disposed) return
              setHistory((current) => current.map((item) => item.id === data.job.id ? data.job : item))
              setActiveJob((current) => current && current.id === data.job.id ? data.job : current)
            } catch (error) {
              if (!disposed) showToast(error.message)
            }
          }))
        }
        tick()
        const timer = window.setInterval(tick, 6000)
        return () => { disposed = true; window.clearInterval(timer) }
      }, [pendingIds, showToast])

      const maxRefs = model ? model.maxImages + (model.maxVideos || 0) + (model.maxAudios || 0) : 9

      const openPicker = (replaceIndex, initialTab, initialAssetId) => {
        setPicker({
          replaceIndex: typeof replaceIndex === 'number' ? replaceIndex : -1,
          initialTab: initialTab || 'image',
          initialAssetId: initialAssetId || '',
        })
      }

      const insertReference = (picked, replaceIndex) => {
        setReferences((current) => {
          const next = [...current]
          const reference = {
            key: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: picked.type || 'image',
            role: '',
            name: picked.name || '素材',
            previewUrl: picked.previewUrl || picked.url || '',
            url: picked.url || '',
            assetId: picked.assetId || '',
          }
          if (typeof replaceIndex === 'number' && replaceIndex >= 0) next[replaceIndex] = reference
          else if (next.length < maxRefs) next.push(reference)
          else showToast('参考素材数量已达上限。')
          return next
        })
      }

      const pasteClipboardToReference = async (replaceIndex) => {
        setContextMenu(null)
        if (!(navigator.clipboard && navigator.clipboard.read)) {
          showToast('当前浏览器不支持读取剪贴板，请在参考素材库里按 Ctrl+V 上传。')
          return
        }
        try {
          const items = await navigator.clipboard.read()
          let blob = null
          let kind = ''
          for (const item of items) {
            for (const type of item.types || []) {
              if (!/^(image|video|audio)\//.test(type)) continue
              blob = await item.getType(type)
              kind = type.split('/')[0]
              break
            }
            if (blob) break
          }
          if (!blob) {
            showToast('剪贴板里没有图片、视频或音频。')
            return
          }
          const suffixMap = { image: 'png', video: 'mp4', audio: 'mp3' }
          const suffix = ((blob.type || '').split('/')[1] || suffixMap[kind] || 'bin').replace('jpeg', 'jpg')
          const file = new File([blob], `粘贴素材-${Date.now()}.${suffix}`, { type: blob.type || `${kind}/${suffix}` })
          const dataUrl = await readFileAsDataURL(file)
          const data = await api('/assets', { method: 'POST', body: JSON.stringify({ name: file.name, dataUrl }) })
          await refreshAssets().catch(() => {})
          const asset = data.asset || {}
          insertReference({
            type: asset.type || kind,
            name: asset.name || file.name,
            url: '',
            previewUrl: asset.url || '',
            assetId: asset.id || '',
          }, replaceIndex)
          showToast('已从剪贴板添加参考素材。')
        } catch (error) {
          showToast(error.message || '读取剪贴板失败，请在参考素材库里按 Ctrl+V 上传。')
        }
      }

      const openPasteMenu = React.useCallback((event, replaceIndex) => {
        event.preventDefault()
        event.stopPropagation()
        const width = 210
        const height = 96
        setContextMenu({
          x: Math.max(8, Math.min(event.clientX, window.innerWidth - width - 8)),
          y: Math.max(8, Math.min(event.clientY, window.innerHeight - height - 8)),
          kind: 'paste',
          replaceIndex: typeof replaceIndex === 'number' ? replaceIndex : -1,
          url: '',
          text: '',
        })
      }, [])

      const triggerDirectUpload = (replaceIndex) => {
        directUploadIndex.current = typeof replaceIndex === 'number' ? replaceIndex : -1
        const input = directUploadRef.current
        if (!input) return
        input.value = ''
        input.click()
      }

      const onDirectUpload = async (event) => {
        const file = event.target.files && event.target.files[0]
        if (!file) return
        const targetIndex = directUploadIndex.current
        try {
          const dataUrl = await readFileAsDataURL(file)
          const data = await api('/assets', { method: 'POST', body: JSON.stringify({ name: file.name, dataUrl, scope: 'reference' }) })
          const asset = data.asset || {}
          const assetType = asset.type || (file.type.indexOf('video/') === 0 ? 'video' : file.type.indexOf('audio/') === 0 ? 'audio' : 'image')
          insertReference({
            type: assetType,
            name: asset.name || file.name,
            url: asset.publicUrl || '',
            previewUrl: asset.url || dataUrl,
            assetId: asset.id || '',
          }, targetIndex)
          showToast('已加入参考栏。')
        } catch (error) {
          showToast(error.message)
        } finally {
          if (event.target) event.target.value = ''
        }
      }

      const roleForIndex = (index) => {
        if (mode === 'first-last') return index === 0 ? 'first_frame' : index === 1 ? 'last_frame' : 'reference_image'
        if (mode === 'image') return index === 0 ? 'first_frame' : 'reference_image'
        return 'reference_image'
      }

      const onPick = (picked) => {
        insertReference(picked, picker ? picker.replaceIndex : -1)
        setPicker(null)
      }

      const removeReference = (index) => {
        setReferences((current) => current.filter((_, at) => at !== index))
      }

      const fixedSlots = mode === 'first-last' ? ['首帧', '尾帧'] : mode === 'image' ? ['首帧'] : []

      const switchMode = (next) => {
        if (next === mode) return
        setMode(next)
        if (next === 'text') return
        setReferences((current) => {
          if (next === 'omni') return current.slice(0, maxRefs)
          const images = current.filter((reference) => reference.type === 'image')
          return images.slice(0, next === 'first-last' ? 2 : 1)
        })
      }

      const canMode = (id) => {
        if (!model) return true
        if (id === 'text') return true
        if (id === 'omni') return maxRefs > 0
        if (id === 'first-last') return model.maxImages >= 2
        if (id === 'image') return model.maxImages >= 1
        return true
      }

      const mentionItems = React.useMemo(() => {
        const query = mention.query.trim().toLowerCase()
        return references
          .map((reference, index) => ({
            key: reference.key || `reference-${index}`,
            label: `参考${index + 1}`,
            sub: reference.name || '',
            type: reference.type === 'image' ? '图片' : reference.type === 'video' ? '视频' : '音频',
            imageUrl: reference.previewUrl || '',
            index,
          }))
          .filter((item) => query === '' || `${item.label}${item.sub}`.toLowerCase().includes(query))
          .slice(0, 8)
      }, [references, mention.query])

      const detectMention = (value, caret) => {
        const before = value.slice(0, caret)
        const match = before.match(/@([^\s@]*)$/)
        if (match && references.length > 0) {
          setMentionPos(caretMenuPosition(promptRef.current, caret))
          setMention({ open: true, query: match[1] || '', index: 0 })
        } else {
          setMention({ open: false, query: '', index: 0 })
        }
      }

      const insertMention = (item) => {
        const textarea = promptRef.current
        const caret = textarea ? textarea.selectionStart : prompt.length
        const before = prompt.slice(0, caret)
        const after = prompt.slice(caret)
        const replaced = before.replace(/@([^\s@]*)$/, `@${item.label} `)
        setPrompt(replaced + after)
        setMention({ open: false, query: '', index: 0 })
        window.setTimeout(() => {
          if (!textarea) return
          textarea.focus()
          textarea.setSelectionRange(replaced.length, replaced.length)
        }, 0)
      }

      const onPromptKeyDown = (event) => {
        if (!mention.open || mentionItems.length === 0) return
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          setMention((current) => ({ ...current, index: (current.index + 1) % mentionItems.length }))
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          setMention((current) => ({ ...current, index: (current.index - 1 + mentionItems.length) % mentionItems.length }))
        } else if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault()
          insertMention(mentionItems[mention.index] || mentionItems[0])
        } else if (event.key === 'Escape') {
          setMention({ open: false, query: '', index: 0 })
        }
      }

      const applyPrompt = (text) => {
        setPrompt((current) => (current.trim() === '' ? text : `${current.trimEnd()}\n\n${text}`))
      }

      const generate = async () => {
        if (!model) return
        const composed = composePrompt(prompt, presetSelection, cameraSelection)
        if (composed.trim() === '') { showToast('先写一段视频描述。'); return }
        const effectiveReferences = mode === 'text' ? [] : references
        if (mode === 'first-last' && effectiveReferences.filter((ref) => ref.type === 'image').length < 2) { showToast('首尾帧模式需要首帧和尾帧两张图。'); return }
        if (mode === 'image' && effectiveReferences.filter((ref) => ref.type === 'image').length < 1) { showToast('图生视频模式需要一张首帧图。'); return }
        const supportsInlineAssets = /^doubao-seedance-2-0/i.test(model.id)
        const missingUrl = effectiveReferences.find((ref) => !ref.url && !(supportsInlineAssets && ref.assetId))
        if (missingUrl) {
          showToast(`「${missingUrl.name}」还没有可用的素材地址，请重新选择或填写公网 HTTPS 链接。`)
          return
        }
        if (settings && settings.confirmCost) {
          const ok = window.confirm(`使用 ${model.label} 生成 ${duration} 秒 ${resolution} 视频（${model.billing}）。确认提交？`)
          if (!ok) return
        }
        setSubmitting(true)
        try {
          const payload = {
            mode,
            model: model.id,
            prompt: composed,
            ratio,
            resolution,
            duration,
            references: effectiveReferences.map((ref, index) => ({
              type: ref.type,
              role: ref.type === 'image'
                ? roleForIndex(index)
                : ref.type === 'audio'
                  ? 'reference_audio'
                  : ref.type === 'video'
                    ? 'reference_video'
                    : '',
              name: ref.name,
              url: ref.url,
              previewUrl: ref.previewUrl,
              assetId: ref.assetId,
            })),
            generateAudio: model.supportsAudio ? generateAudio : false,
            watermark,
            seed: seed.trim(),
          }
          const data = await api('/jobs', { method: 'POST', body: JSON.stringify(payload) })
          setActiveJob(data.job)
          setHistory((current) => [data.job, ...current.filter((job) => job.id !== data.job.id)])
          if (data.job.status === 'failed' || data.job.status === 'unknown') showToast(data.job.error ? data.job.error.message : '提交失败。')
        } catch (error) {
          showToast(error.message)
        } finally {
          setSubmitting(false)
        }
      }

      const cancelActive = async () => {
        if (!activeJob) return
        try {
          const data = await api(`/jobs/${encodeURIComponent(activeJob.id)}`, { method: 'DELETE' })
          setActiveJob(data.job)
          showToast('已请求取消任务。')
        } catch (error) {
          showToast(error.message)
        }
      }

      const selectedPresetChips = PRESET_GROUPS.flatMap((group) => {
        const option = group.options.find((item) => item.id === presetSelection[group.id])
        return option ? [{ group, option }] : []
      })
      const selectedPresetSummary = selectedPresetChips.map(({ group, option }) => `${group.label} · ${option.label}`)
      const selectedCameraSummary = cameraSelection ? cameraSummary(cameraSelection) : ''
      const hasSelectedDesign = selectedPresetChips.length > 0 || !!selectedCameraSummary

      const themeAttr = theme === 'auto' ? undefined : theme
      const headerProvider = provider || { label: '兼容节点', shortLabel: '兼容节点', hasKey: false, keyHint: '' }
      const modeSpec = MODES.find((item) => item.id === mode) || MODES[0]
      const resultModel = activeJob && activeJob.model ? modelOf(status, activeJob.model) : model
      const resultModeSpec = activeJob && activeJob.mode ? (MODES.find((item) => item.id === activeJob.mode) || modeSpec) : modeSpec
      const resultRatio = activeJob && activeJob.ratio ? activeJob.ratio : ratio
      const resultResolution = activeJob && activeJob.resolution ? activeJob.resolution : resolution
      const resultDuration = activeJob && activeJob.duration ? activeJob.duration : duration
      const colorGroup = PRESET_GROUPS.find((group) => group.id === 'color')
      const activeColor = colorGroup ? colorGroup.options.find((item) => item.id === presetSelection.color) : null
      const stagePalette = COLOR_STAGE_PALETTES[activeColor ? activeColor.id : 'default'] || COLOR_STAGE_PALETTES.default
      const stageStyle = {
        background: `radial-gradient(120% 110% at 14% 0%, ${withAlpha(stagePalette[0], .30)}, transparent 58%), radial-gradient(90% 90% at 100% 4%, ${withAlpha(stagePalette[1], .24)}, transparent 56%), linear-gradient(165deg, ${withAlpha(stagePalette[2], .78)}, var(--dsw-alias-bg-base) 76%)`,
        '--vs-dot-color': withAlpha(stagePalette[0], .52),
      }
      const updateBusy = update.state === 'checking' || update.state === 'updating'
      const updateLabel = update.state === 'checking' ? '检查中…'
        : update.state === 'updating' ? '更新中…'
          : update.state === 'available' ? (update.canUpdate ? `更新到 v${update.latestVersion}` : `查看 v${update.latestVersion}`)
            : update.state === 'updated' ? '已更新 · 重启 DSH'
              : update.state === 'current' ? `已最新 v${update.currentVersion}`
                : update.state === 'error' ? '重试检查' : '检查更新'

      if (loadError) {
        return h('div', { className: 'vs-page' },
          h('div', { className: 'vs-shell' },
            h('div', { className: 'vs-card', style: { marginTop: 40, padding: 28 } },
              h('h2', { className: 'vs-title', style: { fontSize: 18 } }, '视频工作台没能启动'),
              h('p', { className: 'vs-sub' }, loadError),
              h('button', { className: 'vs-btn vs-btn-primary', style: { marginTop: 14 }, onClick: () => window.location.reload() }, '重新加载'),
            ),
          ),
        )
      }

      return h('div', { className: 'vs-page', 'data-studio-theme': themeAttr, 'data-studio-night': night ? 'true' : 'false' },
        h('div', { className: 'vs-shell' },
          h('header', { className: 'vs-head' },
            h('div', { className: 'vs-head-main' },
              h('div', { className: 'vs-logo' }, icons.logo(22)),
              h('div', {},
                h('div', { className: 'vs-version-row' },
                  h('p', { className: 'vs-eyebrow' }, `VIDEO WORKBENCH · v${status ? status.version : VERSION}`),
                  h('button', {
                    className: 'vs-update-inline' + (update.state === 'available' ? ' is-ready' : '') + (update.state === 'error' ? ' is-error' : ''),
                    onClick: onUpdateClick,
                    disabled: updateBusy,
                    title: update.message || '检查 GitHub 最新 Release；有新版时执行 git pull，重启 DSH 后生效',
                  }, updateLabel),
                ),
                h('h1', { className: 'vs-title' }, '视频工作台'),
                h('p', { className: 'vs-sub' }, '首尾帧 · 图生视频 · 全能参考 · 文生视频'),
              ),
            ),
            h('div', { className: 'vs-head-right' },
              configuredProviders.length > 0
                ? h('div', { className: 'vs-providers', role: 'tablist', 'aria-label': '切换供应商' },
                  configuredProviders.map((item) => h('button', {
                    key: item.id,
                    type: 'button',
                    role: 'tab',
                    'aria-selected': status && status.provider && status.provider.id === item.id ? 'true' : 'false',
                    className: 'vs-provider' + (status && status.provider && status.provider.id === item.id ? ' active' : ''),
                    onClick: () => switchProvider(item.id),
                    title: `${item.label} · ${item.hasKey ? 'Key 已配置' : '未配置 Key'}`,
                  },
                    h('span', { className: 'vs-provider-dot ok' }),
                    item.shortLabel || item.label,
                  )),
                )
                : h('div', { className: 'vs-provider-empty' },
                  h('span', { className: 'vs-provider-empty-dot', 'aria-hidden': 'true' }),
                  '需要先配置一个 API Key 才可以使用',
                ),
              h('div', { className: 'vs-head-actions' },
                h('button', { className: 'vs-btn vs-btn-ghost vs-header-btn', onClick: sniffModels, disabled: sniffing }, icons.radar(15), sniffing ? '嗅探中…' : '嗅探模型'),
                h('button', { className: 'vs-btn vs-btn-ghost vs-header-btn', onClick: () => Promise.all([refreshStatus(), refreshHistory()]).then(() => showToast('已刷新状态与历史')).catch((e) => showToast(e.message)) }, icons.refresh(15), '刷新'),
                h('button', { className: 'vs-btn vs-btn-ghost vs-header-btn', onClick: () => setSettingsOpen(true) }, icons.gear(15), '配置'),
              ),
            ),
          ),
          h('div', { className: 'vs-grid' },
            h('section', { className: 'vs-card' },
              h('div', { className: 'vs-card-head' },
                h('h2', { className: 'vs-card-title' }, icons.film(15), '创作'),
                h('button', {
                  type: 'button',
                  className: 'vs-library-btn',
                  onClick: () => openPicker(-1, 'image'),
                  title: '打开参考素材库',
                },
                  icons.library(14),
                  '参考素材库',
                  h('span', { className: 'vs-library-count' }, `${characters.length + assets.length}`),
                ),
              ),
              h('div', { className: 'vs-left-scroll' },
                h('div', { className: 'vs-ref-banner' },
                  h('div', { className: 'vs-ref-banner-head' },
                    h('span', {}, '参考'),
                    h('span', { className: 'vs-count' }, mode === 'text' || maxRefs === 0 ? '仅文本' : mode === 'omni' ? `${references.filter((ref) => ref.type === 'image').length}/${model.maxImages}图 · ${references.filter((ref) => ref.type === 'audio').length}/${model.maxAudios}音频 · ${references.filter((ref) => ref.type === 'video').length}/${model.maxVideos}视频` : `${references.length} / ${fixedSlots.length}`),
                  ),
                  h('div', { className: 'vs-ref-banner-body' },
                    maxRefs === 0 || mode === 'text'
                      ? h('div', { className: 'vs-ref-banner-empty' }, icons.image(15), h('span', {}, mode === 'text' ? '文生视频模式无需参考素材，直接写提示词即可。' : '该模型仅支持文本输入，无需参考素材。'))
                      : mode === 'omni'
                      ? h('div', { className: 'vs-ref-strip' },
                        references.map((reference, index) => h('div', {
                          key: reference.key,
                          className: 'vs-ref-slot filled',
                          onClick: () => openPicker(index, reference.type === 'video' ? 'video' : reference.type === 'audio' ? 'audio' : 'image'),
                          title: reference.name,
                        },
                          reference.type === 'image' && reference.previewUrl
                            ? h('img', { src: reference.previewUrl, alt: reference.name })
                            : h('div', { className: 'vs-ref-media-icon' }, reference.type === 'video' ? icons.film(20) : reference.type === 'audio' ? icons.wave(20) : icons.image(20)),
                          h('span', { className: 'vs-ref-badge' }, reference.type === 'image' ? '图片' : reference.type === 'video' ? '视频' : '音频'),
                          !reference.url ? h('span', { className: 'vs-ref-flag' }, '本地') : null,
                          h('button', { className: 'vs-ref-remove', onClick: (event) => { event.stopPropagation(); removeReference(index) }, 'aria-label': '移除' }, icons.close(11)),
                        )),
                        references.length < maxRefs ? h('div', { className: 'vs-ref-slot', onClick: () => triggerDirectUpload(-1), onContextMenu: (event) => openPasteMenu(event, -1) },
                          icons.plus(16),
                          h('div', { className: 'vs-ref-empty' }, h('strong', {}, '加素材'), h('span', {}, '直接上传')),
                        ) : null,
                      )
                      : h('div', { className: 'vs-ref-strip' },
                        fixedSlots.map((label, index) => {
                          const reference = references[index]
                          return h('div', {
                            key: label,
                            className: 'vs-ref-slot' + (reference ? ' filled' : ''),
                            onClick: () => reference ? openPicker(index, 'image') : triggerDirectUpload(index),
                            onContextMenu: reference ? undefined : (event) => openPasteMenu(event, index),
                            title: reference ? reference.name : `上传${label}`,
                          },
                            reference
                              ? h('img', { src: reference.previewUrl, alt: reference.name })
                              : h('div', { className: 'vs-ref-empty' }, icons.plus(15), h('strong', {}, label), h('span', {}, '点击上传')),
                            reference ? h('span', { className: 'vs-ref-badge' }, label) : null,
                            reference ? h('button', { className: 'vs-ref-remove', onClick: (event) => { event.stopPropagation(); removeReference(index) }, 'aria-label': '移除' }, icons.close(11)) : null,
                          )
                        }),
                      ),
                  ),
                ),
                h('div', { className: 'vs-prompt-block' },
                  h('div', { className: 'vs-label' }, h('span', {}, '提示词'), h('span', { className: 'vs-count' }, `${prompt.length} 字`)),
                  h('div', { className: 'vs-textarea-wrap' },
                    h('textarea', {
                      ref: promptRef,
                      className: 'vs-textarea',
                      value: prompt,
                      onChange: (event) => {
                        setPrompt(event.target.value)
                        detectMention(event.target.value, event.target.selectionStart || event.target.value.length)
                      },
                      onKeyDown: onPromptKeyDown,
                      onContextMenu: openPromptMenu,
                      onBlur: () => window.setTimeout(() => setMention((current) => ({ ...current, open: false })), 130),
                      placeholder: '描述主体、动作、镜头运动与氛围。输入 @ 可以引用参考栏中的素材…',
                    }),
                    mention.open && mentionItems.length > 0 ? h('div', {
                      className: 'vs-mention',
                      style: { left: `${mentionPos.left}px`, top: `${mentionPos.top}px` },
                    },
                      mentionItems.map((item, index) => h('button', {
                        key: item.key,
                        className: 'vs-mention-item' + (index === mention.index ? ' active' : ''),
                        onMouseDown: (event) => { event.preventDefault(); insertMention(item) },
                      },
                        h('span', { className: 'vs-mention-thumb' }, item.imageUrl ? h('img', { src: item.imageUrl, alt: item.label }) : icons.image(12)),
                        h('span', { className: 'vs-mention-label' },
                          h('strong', {}, item.label),
                          item.sub ? h('span', { className: 'vs-mention-sub' }, item.sub) : null,
                        ),
                        h('span', { className: 'vs-mention-type' }, item.type),
                      )),
                    ) : null,
                  ),
                ),
                h('div', { className: 'vs-toolrow' },
                  h('button', { className: 'vs-tool-chip', onClick: () => setPromptLibOpen(true) }, icons.library(13), '提示词库'),
                  PRESET_GROUPS.map((group) => h('button', {
                    key: group.id,
                    type: 'button',
                    className: 'vs-tool-chip vs-tool-preset' + (presetSelection[group.id] ? ' active' : ''),
                    onClick: () => { setPresetTab(group.id); setPresetGroup(group.id) },
                  }, group.label, presetSelection[group.id] ? h('i', {}, '·') : null)),
                  h('button', {
                    type: 'button',
                    className: 'vs-tool-chip vs-tool-camera' + (cameraSelection ? ' active' : ''),
                    onClick: () => setCameraOpen(true),
                  }, icons.camera(13), '相机'),
                ),
                hasSelectedDesign ? h('div', { className: 'vs-selected-chips' },
                  selectedPresetChips.map(({ group, option }) => h('span', { key: group.id, className: 'vs-selected-chip' },
                    h('button', {
                      type: 'button',
                      className: 'vs-chip-edit',
                      title: '点击重新选择',
                      onClick: () => setPresetGroup(group.id),
                    }, `${group.label} · ${option.label}`),
                    h('button', {
                      type: 'button',
                      className: 'vs-chip-remove',
                      title: '移除这个预设',
                      onClick: () => {
                        const next = Object.assign({}, presetSelection)
                        delete next[group.id]
                        setPresetSelection(next)
                      },
                    }, icons.close(10)),
                  )),
                  selectedCameraSummary ? h('span', { key: 'camera', className: 'vs-selected-chip' },
                    h('button', {
                      type: 'button',
                      className: 'vs-chip-edit',
                      title: '点击重新选择相机',
                      onClick: () => setCameraOpen(true),
                    }, `相机 · ${selectedCameraSummary}`),
                    h('button', {
                      type: 'button',
                      className: 'vs-chip-remove',
                      title: '移除相机',
                      onClick: () => setCameraSelection(null),
                    }, icons.close(10)),
                  ) : null,
                  h('button', {
                    type: 'button',
                    className: 'vs-selected-clear',
                    onClick: () => { setPresetSelection({}); setCameraSelection(null) },
                  }, '清空'),
                ) : null,
              ),
              h('div', { className: 'vs-bottom-bar' },
                h('div', { className: 'vs-bottom-controls' },
                  h('label', { className: 'vs-bottom-field' }, h('span', {}, '模型'),
                    availableModels.length
                      ? h('select', { className: 'vs-select vs-bottom-select', value: modelId, onChange: (event) => setModelId(event.target.value) },
                        availableModels.map((item) => h('option', { key: item.id, value: item.id }, item.label)),
                      )
                      : h('span', { className: 'vs-bottom-static' }, model ? model.label : '加载模型…'),
                  ),
                  h('label', { className: 'vs-bottom-field' }, h('span', {}, '类型'),
                    h('select', { className: 'vs-select vs-bottom-select', value: mode, onChange: (event) => switchMode(event.target.value) },
                      MODES.map((item) => h('option', { key: item.id, value: item.id, disabled: !canMode(item.id) }, item.label)),
                    ),
                  ),
                  h('div', { className: 'vs-bottom-field vs-params-wrap', ref: paramsRef },
                    h('span', {}, '参数'),
                    h('button', {
                      type: 'button',
                      className: 'vs-params-trigger' + (paramsOpen ? ' open' : ''),
                      onClick: () => setParamsOpen((current) => !current),
                    },
                      icons.gear(13),
                      h('span', {}, `${ratio} · ${resolution} · ${duration}s`),
                      h('span', { className: 'vs-params-caret' }, icons.chevronDown(11)),
                    ),
                    paramsOpen && model ? h('div', { className: 'vs-params-popover' },
                      h('div', { className: 'vs-params-group' },
                        h('span', { className: 'vs-params-label' }, '比例'),
                        h('div', { className: 'vs-params-grid' },
                          model.ratios.map((value) => h('button', {
                            key: value,
                            type: 'button',
                            className: 'vs-params-option' + (ratio === value ? ' active' : ''),
                            onClick: () => setRatio(value),
                          }, value)),
                        ),
                      ),
                      h('div', { className: 'vs-params-group' },
                        h('span', { className: 'vs-params-label' }, '分辨率'),
                        h('div', { className: 'vs-params-grid' },
                          model.resolutions.map((value) => h('button', {
                            key: value,
                            type: 'button',
                            className: 'vs-params-option' + (resolution === value ? ' active' : ''),
                            onClick: () => setResolution(value),
                          }, value)),
                        ),
                      ),
                      h('div', { className: 'vs-params-group' },
                        h('span', { className: 'vs-params-label' }, '时长'),
                        h('div', { className: 'vs-params-grid vs-params-grid-duration' },
                          model.durations.map((value) => h('button', {
                            key: value,
                            type: 'button',
                            className: 'vs-params-option' + (Number(duration) === Number(value) ? ' active' : ''),
                            onClick: () => setDuration(Number(value)),
                          }, `${value}s`)),
                        ),
                      ),
                    ) : null,
                  ),
                ),
                h('div', { className: 'vs-bottom-aux' },
                  h('div', { className: 'vs-advanced' },
                    model && model.supportsAudio ? h('label', { className: 'vs-check' }, h('input', { type: 'checkbox', checked: generateAudio, onChange: (event) => setGenerateAudio(event.target.checked) }), '生成音频') : null,
                    h('label', { className: 'vs-check' }, h('input', { type: 'checkbox', checked: watermark, onChange: (event) => setWatermark(event.target.checked) }), '水印'),
                    h('label', { className: 'vs-check', style: { gap: 4 } }, 'Seed',
                      h('input', { className: 'vs-input', style: { width: 70, height: 24, padding: '0 7px', fontSize: 11 }, value: seed, onChange: (event) => setSeed(event.target.value.replace(/[^0-9]/g, '')), placeholder: '随机' }),
                    ),
                  ),
                  h('span', { className: 'vs-bottom-hint' }, model ? model.note : '请先在设置里配置服务商与 API Key'),
                ),
                h('button', { className: 'vs-btn vs-btn-primary vs-generate-btn vs-generate-full', onClick: generate, disabled: submitting || !model },
                  submitting ? '正在提交…' : `生成视频${model ? ` · ${duration}s` : ''}`,
                ),
              ),

            ),
            h('section', { className: 'vs-card' },
              h('div', { className: 'vs-card-head' },
                h('h2', { className: 'vs-card-title' }, icons.play(16), '预览'),
                activeJob ? h('span', { className: 'vs-status ' + activeJob.status },
                  h('i'),
                  activeJob.status === 'succeeded' ? '已完成' : activeJob.status === 'failed' ? '失败' : activeJob.status === 'unknown' ? '状态未知' : activeJob.status === 'cancelled' ? '已取消' : activeJob.status === 'expired' ? '已过期' : '生成中',
                ) : h('span', { className: 'vs-card-hint' }, '等待第一支片子'),
              ),
              h('div', { className: 'vs-result-meta' },
                h('span', {}, resultModel ? resultModel.label : '模型'),
                h('span', { className: 'vs-meta-dot' }),
                h('span', {}, resultModeSpec.label),
                h('span', { className: 'vs-meta-dot' }),
                h('span', {}, `${resultRatio} · ${resultResolution} · ${resultDuration}s`),
                activeJob ? h(React.Fragment, null,
                  h('span', { className: 'vs-meta-dot' }),
                  h('span', {}, activeJob.status === 'succeeded' ? '已完成' : activeJob.status === 'failed' ? '失败' : '生成中'),
                ) : null,
                h('span', { className: 'vs-result-count' }, `最近 ${history.length} 条`),
              ),
              h('div', { className: 'vs-right-scroll' },
                h('div', { className: 'vs-stage is-light' + (activeJob && activeJob.status === 'succeeded' && activeJob.videoUrl ? ' has-result' : ''), style: stageStyle },
                  activeJob && activeJob.status === 'succeeded' && activeJob.videoUrl
                    ? h('video', { src: activeJob.videoUrl, controls: true, autoPlay: true, loop: true, playsInline: true, onContextMenu: (event) => openVideoMenu(event, activeJob) })
                    : activeJob && ['submitting', 'queued', 'running'].includes(activeJob.status)
                      ? h('div', { className: 'vs-stage-busy' },
                        h('div', { className: 'vs-spinner' }),
                        h('strong', {}, activeJob.status === 'submitting' ? '正在提交任务…' : '正在生成视频…'),
                        h('span', {}, `已等待 ${formatElapsed(activeJob.elapsedMs)} · ${activeJob.modelLabel || ''} · ${activeJob.resolution} · ${activeJob.duration}s`),
                        h('div', { className: 'vs-busy-bar' }, h('i')),
                        activeJob.status !== 'submitting' && String(activeJob.model).startsWith('doubao') ? h('button', { className: 'vs-btn vs-btn-ghost', style: { marginTop: 14, height: 28, fontSize: 11 }, onClick: cancelActive }, '取消任务') : null,
                      )
                      : activeJob && (activeJob.status === 'failed' || activeJob.status === 'unknown' || activeJob.status === 'cancelled' || activeJob.status === 'expired')
                        ? h('div', { className: 'vs-stage-error' },
                          h('strong', {}, activeJob.status === 'unknown' ? '提交结果未知' : '生成失败'),
                          h('span', {}, activeJob.error ? activeJob.error.message : '任务没有完成，请调整参数后重试。'),
                        )
                        : h(React.Fragment, null,
                          h(DotField, { key: 'static', animated: true }),
                          h('div', { className: 'vs-stage-empty' },
                            h('div', { className: 'vs-stage-empty-icon' }, emptyCanvasIcon(26)),
                            h('strong', {}, '准备开始创作'),
                            h('span', {}, '在左侧写下画面描述，或加入参考素材。点击「生成视频」后，结果会显示在这里。'),
                            h('div', { className: 'vs-stage-empty-tags' },
                              h('span', { className: 'vs-stage-empty-tag' }, '文生视频'),
                              h('span', { className: 'vs-stage-empty-tag' }, '图生视频'),
                              h('span', { className: 'vs-stage-empty-tag' }, '首尾帧'),
                              h('span', { className: 'vs-stage-empty-tag' }, '全能参考'),
                            ),
                          ),
                        ),
                  activeJob && activeJob.status === 'succeeded' && activeJob.videoUrl ? h('div', { className: 'vs-stage-top-actions' },
                    h('button', { className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => deleteHistory(activeJob), disabled: deletingHistoryId !== '' }, icons.trash(13), '删除'),
                  ) : null,
                  activeJob && activeJob.status === 'succeeded' && activeJob.videoUrl ? h('div', { className: 'vs-stage-corner' },
                    h('a', { className: 'vs-btn vs-btn-ghost vs-btn-sm', href: activeJob.videoUrl, download: true }, icons.download(13), '下载'),
                    h('button', { className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => window.open(activeJob.videoUrl, '_blank') }, icons.external(13), '打开'),
                  ) : null,
                ),
                h('div', { className: 'vs-history' },
                  h('div', { className: 'vs-history-head' },
                    h('div', { className: 'vs-label', style: { margin: 0 } }, h('span', {}, '最近生成'), h('span', { className: 'vs-count' }, `${history.length} 条`)),
                    h('button', { type: 'button', className: 'vs-btn vs-btn-ghost vs-btn-sm', onClick: () => api('/open-output-folder', { method: 'POST' }).then((data) => showToast(`已打开：${data.dir}`)).catch((err) => showToast(err.message)) }, icons.folder(13), '打开目录'),
                  ),
                  history.length === 0
                    ? h('div', { className: 'vs-history-empty' }, '还没有生成记录。')
                    : h('div', { className: 'vs-history-list' },
                      history.map((job) => h('div', {
                        key: job.id,
                        className: 'vs-history-item' + (activeJob && activeJob.id === job.id ? ' active' : ''),
                        role: 'button',
                        tabIndex: 0,
                        onClick: () => {
                          setActiveJob(job)
                          if (job.model) setModelId(job.model)
                          if (job.mode) setMode(job.mode)
                          if (job.ratio) setRatio(job.ratio)
                          if (job.resolution) setResolution(job.resolution)
                          if (job.duration) setDuration(Number(job.duration))
                        },
                        onContextMenu: (event) => openVideoMenu(event, job),
                        title: job.prompt,
                        onKeyDown: (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            event.currentTarget.click()
                          }
                        },
                      },
                        h('div', { className: 'vs-history-thumb' },
                          job.status === 'succeeded' && job.videoUrl
                            ? h('video', {
                              src: job.videoUrl,
                              muted: true,
                              preload: 'metadata',
                              playsInline: true,
                              onLoadedMetadata: (event) => {
                                try { event.currentTarget.currentTime = Math.min(0.12, event.currentTarget.duration || 0.12) } catch {}
                              },
                            })
                            : h('span', { className: 'vs-history-thumb-fallback' },
                              ['submitting', 'queued', 'running'].includes(job.status) ? h('span', { className: 'vs-spinner' }) : icons.play(17)),
                        ),
                        h('div', { className: 'vs-history-body' },
                          h('div', { className: 'vs-history-prompt' }, job.prompt || '（无提示词）'),
                          h('span', { className: 'vs-history-state ' + job.status }),
                        ),
                        h('button', {
                          type: 'button',
                          className: 'vs-history-delete',
                          title: '删除记录',
                          disabled: deletingHistoryId !== '',
                          onClick: (event) => { event.stopPropagation(); deleteHistory(job) },
                          onContextMenu: (event) => event.stopPropagation(),
                        }, deletingHistoryId === job.id ? h('span', { className: 'vs-spinner' }) : icons.trash(12)),
                      )),
                    ),
                ),
              ),
            ),
          ),
        ),
        h('input', {
          ref: directUploadRef,
          type: 'file',
          accept: mode === 'omni' ? 'image/*,video/*,audio/*' : 'image/*',
          style: { display: 'none' },
          onChange: onDirectUpload,
        }),
        settingsOpen && status ? h(SettingsModal, {
          status,
          theme,
          onThemeChange: setTheme,
          onClose: () => setSettingsOpen(false),
          onSaved: async () => { await refreshStatus(); await refreshHistory().catch(() => {}) },
        }) : null,
        picker ? h(AssetPicker, {
          type: 'all',
          characters,
          initialTab: picker.initialTab || 'image',
          initialAssetId: picker.initialAssetId || '',
          onPick,
          onInsert: applyPrompt,
          onManageCharacters: () => setCharacterOpen(true),
          onClose: () => setPicker(null),
        }) : null,
        promptLibOpen ? h(PromptLibraryModal, { onUse: applyPrompt, onClose: () => setPromptLibOpen(false) }) : null,
        presetGroup ? h(PresetModal, {
          group: PRESET_GROUPS.find((group) => group.id === presetGroup),
          value: presetSelection[presetGroup] || '',
          onSelect: (id) => setPresetSelection((current) => {
            const next = { ...current }
            if (id) next[presetGroup] = id
            else delete next[presetGroup]
            return next
          }),
          onClose: () => setPresetGroup(''),
        }) : null,
        cameraOpen ? h(CameraModal, { value: cameraSelection, onSelect: setCameraSelection, onClose: () => setCameraOpen(false) }) : null,
        characterOpen ? h(CharacterModal, {
          characters,
          assets,
          onInsert: applyPrompt,
          onClose: () => setCharacterOpen(false),
          onChanged: () => { refreshCharacters().catch(() => {}); refreshAssets().catch(() => {}) },
        }) : null,
        contextMenu ? h('div', {
          className: 'vs-context-menu',
          style: { left: `${contextMenu.x}px`, top: `${contextMenu.y}px` },
          onMouseDown: (event) => event.stopPropagation(),
          onClick: (event) => event.stopPropagation(),
        },
          contextMenu.kind === 'paste' ? h(React.Fragment, null,
            h('button', {
              className: 'vs-context-item',
              onClick: () => pasteClipboardToReference(contextMenu.replaceIndex),
            }, icons.upload(13), '粘贴剪贴板素材'),
            h('button', {
              className: 'vs-context-item',
              onClick: () => {
                const replaceIndex = contextMenu.replaceIndex
                setContextMenu(null)
                openPicker(replaceIndex, 'image')
              },
            }, icons.library(13), '从参考素材库选择'),
          ) : h(React.Fragment, null,
            contextMenu.kind === 'video' ? h('button', {
              className: 'vs-context-item',
              disabled: !contextMenu.url,
              onClick: () => copyVideo({ videoUrl: contextMenu.url, localFile: contextMenu.localFile, localPath: contextMenu.localPath }),
            }, icons.copy(13), '复制视频') : null,
            h('button', {
              className: 'vs-context-item',
              disabled: !contextMenu.text,
              onClick: () => {
                setContextMenu(null)
                copyText(contextMenu.text, '提示词已复制')
              },
            }, icons.copy ? icons.copy(13) : null, '复制提示词'),
          ),
        ) : null,
        toast ? h('div', { className: 'vs-toast' }, toast) : null,
      )
    }

    function apply(ctx) {
      ensureStyles()

      ctx.inject(['slots'], (slotsCtx) => {
        const slots = slotsCtx.slots
        return slots.inject('sidebar.panellist', () => {
          try {
            return slots.register({
              name: 'sidebar.panellist',
              id: 'video-studio',
              order: 31,
              label: () => '视频工作台',
            }, StudioIcon)
          } catch {
            return () => {}
          }
        })
      })

      ctx.inject(['slots'], (slotsCtx) => {
        const slots = slotsCtx.slots
        return slots.inject('main', () => {
          try {
            return slots.register({
              name: 'main',
              key: 'video-studio',
            }, () => h(PluginErrorBoundary, null, h(StudioPage)))
          } catch {
            return () => {}
          }
        })
      })

      ctx.inject(['slots'], (slotsCtx) => {
        const slots = slotsCtx.slots
        return slots.inject('conversation.chat.commandview', () => {
          try {
            return slots.register({
              name: 'conversation.chat.commandview',
              key: 'video',
            }, () => h(PluginErrorBoundary, null, h(StudioPage)))
          } catch {
            return () => {}
          }
        })
      })
    }

    module.exports = { name: 'video-studio', apply, inject: [] }
    return module.exports
  },
})
