/** 56 个民族（用于随机测试数据与下拉选项） */
export const ETHNICITIES = [
  '汉族', '蒙古族', '回族', '藏族', '维吾尔族', '苗族', '彝族', '壮族', '布依族', '朝鲜族',
  '满族', '侗族', '瑶族', '白族', '土家族', '哈尼族', '哈萨克族', '傣族', '黎族', '傈僳族',
  '佤族', '畲族', '高山族', '拉祜族', '水族', '东乡族', '纳西族', '景颇族', '柯尔克孜族', '土族',
  '达斡尔族', '仫佬族', '羌族', '布朗族', '撒拉族', '毛南族', '仡佬族', '锡伯族', '阿昌族', '普米族',
  '塔吉克族', '怒族', '乌孜别克族', '俄罗斯族', '鄂温克族', '德昂族', '保安族', '裕固族', '京族', '塔塔尔族',
  '独龙族', '鄂伦春族', '赫哲族', '门巴族', '珞巴族', '基诺族',
]

/** 常见姓氏（随机组合生成虚构姓名） */
export const SURNAMES = [
  '王', '李', '张', '刘', '陈', '杨', '黄', '赵', '吴', '周', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗',
  '郑', '梁', '谢', '宋', '唐', '许', '韩', '冯', '邓', '曹', '彭', '曾', '肖', '田', '董', '袁', '潘', '于', '蒋', '蔡',
  '余', '杜', '叶', '程', '苏', '魏', '吕', '丁', '任', '沈', '姚', '卢', '姜', '崔', '钟', '谭', '陆', '汪', '范', '金',
  '石', '廖', '贾', '夏', '韦', '傅', '方', '白', '邹', '孟', '熊', '秦', '邱', '江', '尹', '薛', '段', '雷', '侯', '龙',
  '史', '陶', '黎', '贺', '顾', '毛', '郝', '龚', '邵', '万', '钱', '严', '武', '戴', '莫', '孔', '向', '汤',
]

/** 男性名字用字 */
export const MALE_CHARS = [
  '伟', '强', '磊', '军', '洋', '勇', '杰', '涛', '明', '超', '鹏', '辉', '刚', '健', '峰', '波', '斌', '宇', '浩', '凯',
  '亮', '旭', '晨', '阳', '帆', '帅', '楠', '鑫', '昊', '睿', '泽', '航', '轩', '然', '博', '文', '远', '嘉', '豪', '俊',
  '天', '子', '思', '志', '建', '立', '卫', '东', '晓', '家', '星', '辰', '逸', '飞', '宏', '哲', '瑞', '铭', '诚', '毅',
  '恒', '霖', '宸', '承', '恩', '启', '云', '安', '正', '少', '华', '德', '海', '山', '江', '松', '青', '新', '世', '永',
  '康', '国',
]

/** 女性名字用字 */
export const FEMALE_CHARS = [
  '芳', '娜', '敏', '静', '丽', '艳', '娟', '霞', '秀', '英', '玲', '燕', '梅', '婷', '雪', '颖', '琳', '佳', '怡', '欣',
  '悦', '妍', '涵', '诗', '梦', '琪', '雨', '语', '彤', '菲', '瑶', '萱', '蕊', '薇', '茜', '蕾', '露', '思', '婉', '清',
  '欢', '馨', '慧', '淑', '兰', '玉', '珍', '凤', '丹', '萍', '莉', '媛', '倩', '依', '诺', '曦', '筱', '雅', '琴', '韵',
  '岚', '晴', '柔', '书', '可', '心', '若', '溪', '念', '安', '然', '知', '夏', '初', '沐', '晨', '桐', '芷', '采', '曼',
  '妮', '梓', '晓',
]

/** 虚构门牌/小区后缀模板中的街道名 */
export const STREETS = [
  '人民路', '解放路', '建设路', '中山路', '文化路', '和平路', '新华路', '光明路', '幸福路', '育才路',
  '府前街', '学府路', '滨江大道', '科技路', '花园路', '长江路', '迎宾大道', '朝阳路', '振兴路', '环城东路',
  '青年路', '东风路', '文三路', '学院路', '银河路', '锦绣路', '望江路', '凤鸣路', '龙腾路', '金桂路',
  '梧桐路', '翠竹路', '玉兰路', '丁香路', '海棠路', '紫荆路', '银杏路', '香樟路', '白杨路', '青松路',
]

/** 正面主题预设 */
export const THEMES = {
  classic: {
    name: '经典蓝',
    from: '#eef7fd',
    to: '#c4e0f4',
    accent: '#2f7fbf',
    label: '#1a6ba6',
  },
  celadon: {
    name: '青瓷绿',
    from: '#effaf5',
    to: '#c6e8dc',
    accent: '#2f9c86',
    label: '#1b7a69',
  },
  warm: {
    name: '暖米白',
    from: '#fcfaf3',
    to: '#eee5d1',
    accent: '#b58d4f',
    label: '#886833',
  },
  violet: {
    name: '丁香紫',
    from: '#f5f2fe',
    to: '#dcd4f7',
    accent: '#7b63cb',
    label: '#5a46a9',
  },
  rose: {
    name: '樱粉',
    from: '#fef4f7',
    to: '#f8dbe5',
    accent: '#c76a8f',
    label: '#a34a70',
  },
}

export const THEME_LIST = Object.entries(THEMES).map(([key, value]) => ({ key, ...value }))

/** 字体选项（均使用系统字体回退，无需联网加载） */
export const FONTS = {
  hei: {
    name: '黑体（默认）',
    family: '"SimHei", "Heiti SC", "STHeiti", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
  },
  yahei: {
    name: '微软雅黑 / 苹方',
    family: '"Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif',
  },
  song: {
    name: '宋体',
    family: '"SimSun", "Songti SC", "STSong", "Noto Serif SC", serif',
  },
  kai: {
    name: '楷体',
    family: '"KaiTi", "Kaiti SC", "STKaiti", "楷体", serif',
  },
  yuan: {
    name: '圆体',
    family: '"YouYuan", "Yuanti SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  deng: {
    name: '等线',
    family: '"DengXian", "Microsoft YaHei", "PingFang SC", sans-serif',
  },
  system: {
    name: '系统默认',
    family: 'system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif',
  },
}

export const FONT_LIST = Object.entries(FONTS).map(([key, value]) => ({ key, ...value }))

/** 头像模式 */
export const AVATAR_MODES = [
  { label: '跟随性别', value: 'auto' },
  { label: '男', value: 'male' },
  { label: '女', value: 'female' },
]

/** 导出清晰度（相对于 856×540 逻辑尺寸的倍数） */
export const EXPORT_SCALES = [
  { label: '1x 标准（856×540）', value: 1 },
  { label: '2x 高清（1712×1080）', value: 2 },
  { label: '3x 超清（2568×1620）', value: 3 },
  { label: '4x 超清+（3424×2160）', value: 4 },
]

/** 批量生成数量选项 */
export const BATCH_SIZES = [
  { label: '6 人', value: 6 },
  { label: '12 人', value: 12 },
  { label: '24 人', value: 24 },
]

/** 默认样式配置 */
export function createDefaultStyle() {
  return {
    themeKey: 'classic',
    customBgFrom: THEMES.classic.from,
    customBgTo: THEMES.classic.to,
    customAccent: THEMES.classic.accent,
    customLabel: THEMES.classic.label,
    patternPct: 55,
    watermark: true,
    radius: 26,
    fontKey: 'hei',
    avatarMode: 'auto',
    customAvatar: null,
    exportScale: 2,
    exportFormat: 'png',
  }
}
