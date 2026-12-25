(function () {
  'use strict';

  const STORAGE_KEY = 'vc-maker-resume-v1';
  const UI_KEY = 'vc-maker-ui-v1';
  const COLORS = ['#2563eb', '#0f766e', '#b91c1c', '#7c3aed', '#1f2937', '#c2410c'];
  const DEFAULT_SETTINGS = { template: 'classic', color: '#2563eb', font: 'sans', density: 'normal', photoMode: 'show', showPhoto: true };

  const CUSTOM_PREFIX = 'custom:';
  const DEFAULT_ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'awards'];

  const INFO_PRESETS = [
    '求职意向', '手机', '邮箱', '所在城市', '个人主页',
    '工作年限', '学历', '政治面貌', '籍贯', '微信号', '作品集', '语言能力'
  ];
  const LEGACY_INFO = [
    { key: 'title', label: '求职意向' },
    { key: 'phone', label: '手机' },
    { key: 'email', label: '邮箱' },
    { key: 'city', label: '所在城市' },
    { key: 'website', label: '个人主页' }
  ];

  function defaultInfoFields() {
    return LEGACY_INFO.map(function (f) { return { id: uid(), label: f.label, value: '' }; });
  }

  function defaultSections() {
    return {
      summary: { title: '个人简介', visible: true, column: 'main' },
      experience: { title: '工作经历', visible: true, column: 'main' },
      projects: { title: '项目经历', visible: true, column: 'main' },
      education: { title: '教育经历', visible: true, column: 'side' },
      skills: { title: '专业技能', visible: true, column: 'side' },
      awards: { title: '荣誉证书', visible: true, column: 'side' }
    };
  }

  const LIST_DEFS = {
    education: {
      title: '教育经历',
      addLabel: '+ 添加教育经历',
      fields: [
        { key: 'school', label: '学校名称', placeholder: '如：复旦大学' },
        { key: 'degree', label: '学历', placeholder: '如：本科 / 硕士' },
        { key: 'major', label: '专业', placeholder: '如：工商管理 / 汉语言文学' },
        { key: 'date', label: '起止时间', placeholder: '如：2016.09 - 2020.06' },
        { key: 'description', label: '补充信息', type: 'textarea', full: true, textareaClass: 'textarea-mid', placeholder: '主修课程、GPA、荣誉等，每行一条' }
      ]
    },
    experience: {
      title: '工作经历',
      addLabel: '+ 添加工作经历',
      fields: [
        { key: 'company', label: '单位名称', placeholder: '如：某某科技有限公司' },
        { key: 'role', label: '职位', placeholder: '如：项目经理 / 运营专员' },
        { key: 'date', label: '起止时间', placeholder: '如：2021.03 - 至今' },
        { key: 'location', label: '工作地点', placeholder: '如：上海' },
        { key: 'description', label: '工作内容 / 成果', type: 'textarea', full: true, textareaClass: 'textarea-tall', placeholder: '每行写一条，建议使用 STAR 法则量化成果', hint: '每行自动生成一条项目符号' }
      ]
    },
    projects: {
      title: '项目经历',
      addLabel: '+ 添加项目经历',
      fields: [
        { key: 'name', label: '项目名称', placeholder: '如：品牌升级项目 / 门店管理系统' },
        { key: 'role', label: '担任角色', placeholder: '如：项目负责人 / 核心成员' },
        { key: 'date', label: '起止时间', placeholder: '如：2022.05 - 2022.12' },
        { key: 'link', label: '项目链接', placeholder: '如：作品链接 / 项目网址' },
        { key: 'summary', label: '项目描述', type: 'textarea', full: true, textareaClass: 'textarea-short', placeholder: '用 1–2 句话概述项目背景、目标与规模', hint: '以段落形式展示，介绍项目本身' },
        { key: 'description', label: '职责与成果', type: 'textarea', full: true, textareaClass: 'textarea-tall', placeholder: '每行写一条，突出你的职责与可量化成果', hint: '每行自动生成一条项目符号' }
      ]
    },
    skills: {
      title: '专业技能',
      addLabel: '+ 添加能力分组',
      fields: [
        { key: 'category', label: '能力分类', placeholder: '如：专业能力 / 工具应用' },
        { key: 'items', label: '能力内容', type: 'textarea', full: true, textareaClass: 'textarea-short', placeholder: '如：项目管理 / 数据分析 / 沟通协作' }
      ]
    },
    awards: {
      title: '荣誉证书',
      addLabel: '+ 添加荣誉 / 证书',
      fields: [
        { key: 'title', label: '名称', placeholder: '如：年度优秀员工 / 奖学金' },
        { key: 'date', label: '获得时间', placeholder: '如：2023.12' },
        { key: 'description', label: '补充说明', type: 'textarea', full: true, textareaClass: 'textarea-short', placeholder: '颁发机构或简要说明' }
      ]
    }
  };

  function uid(prefix) {
    return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 9);
  }

  function emptyItem(listKey) {
    const out = { id: uid() };
    LIST_DEFS[listKey].fields.forEach(function (f) { out[f.key] = ''; });
    return out;
  }

  function blankData(settings) {
    const data = {
      meta: { hash: '' },
      settings: Object.assign({}, settings || DEFAULT_SETTINGS),
      basics: { name: '', photo: '', infoFields: defaultInfoFields() },
      summary: '',
      sections: defaultSections(),
      sectionOrder: DEFAULT_ORDER.slice(),
      customModules: {}
    };
    Object.keys(LIST_DEFS).forEach(function (key) { data[key] = []; });
    return data;
  }

  function buildSample(cfg) {
    const data = blankData();
    const src = cfg.basics || {};
    data.basics.name = src.name || '';
    data.basics.photo = src.photo || '';
    data.basics.infoFields = Array.isArray(src.infoFields)
      ? src.infoFields.map(function (f) { return { id: uid(), label: f.label || '', value: f.value || '' }; })
      : defaultInfoFields();
    data.summary = cfg.summary || '';
    ['education', 'experience', 'projects', 'skills', 'awards'].forEach(function (key) {
      data[key] = (cfg[key] || []).map(function (item) {
        return Object.assign(emptyItem(key), item, { id: uid() });
      });
    });
    return data;
  }

  const SAMPLE_PRESETS = [
    {
      id: 'general', name: '通用示例', desc: '不限行业，适合项目协调 / 综合岗位',
      build: function () {
        return buildSample({
          basics: { name: '张明', title: '项目管理 / 运营协调', phone: '138-0013-8000', email: 'zhangming@example.com', city: '上海', website: '' },
          summary: '5 年跨部门项目与业务运营经验，擅长需求梳理、流程优化与团队协作。曾主导多个从立项到落地的完整项目，注重结果量化与复盘沉淀，具备良好的沟通协调与问题解决能力。',
          education: [
            { school: '复旦大学', degree: '本科', major: '工商管理', date: '2016.09 - 2020.06',
              description: '主修课程：管理学、市场营销、统计学、组织行为学\nGPA 3.7 / 4.0，连续三年获得校级奖学金' }
          ],
          experience: [
            { company: '星云科技有限公司', role: '项目经理', date: '2021.04 - 至今', location: '上海',
              description: '负责跨部门项目统筹，协调业务、运营与执行团队推进 10+ 项重点任务按期交付\n梳理并优化核心业务流程，平均交付周期缩短约 25%，返工率明显下降\n建立周报、里程碑与复盘机制，推动关键指标可视化，团队协同效率提升\n带教 3 名新同事，组织内部分享与经验沉淀' },
            { company: '青禾网络科技有限公司', role: '运营专员', date: '2020.07 - 2021.03', location: '杭州',
              description: '负责用户调研与活动策划，独立完成 5 场线上及线下活动落地\n整理反馈数据并输出改进建议，用户满意度提升 15%' }
          ],
          projects: [
            { name: '企业服务流程优化项目', role: '项目负责人', date: '2022.06 - 2023.03', link: '',
              summary: '面向内部 30+ 业务团队的服务流程梳理与标准化项目，目标是缩短交付周期、降低跨部门协作成本。',
              description: '访谈 30+ 一线用户与业务方，梳理出 8 个高频痛点并制定改进方案\n推动标准化操作手册落地，相关环节处理效率提升约 40%\n项目上线后覆盖 30+ 团队，并获年度内部创新奖' }
          ],
          skills: [
            { category: '专业能力', items: '项目管理 / 需求分析 / 流程优化 / 数据分析' },
            { category: '工具应用', items: 'Excel / PowerPoint / 飞书 / 钉钉 / 基础 SQL' },
            { category: '通用能力', items: '跨部门沟通 / 方案撰写 / 团队培训 / 复盘总结' }
          ],
          awards: [
            { title: '年度优秀员工', date: '2023.12', description: '星云科技有限公司' }
          ]
        });
      }
    },
    {
      id: 'product', name: '产品与运营', desc: '产品经理 / 用户增长 / 内容运营',
      build: function () {
        return buildSample({
          basics: { name: '李思', title: '产品经理', phone: '139-0013-9000', email: 'lisi@example.com', city: '北京', website: '' },
          summary: '4 年产品规划与用户增长经验，覆盖需求调研、方案设计、上线验证到迭代优化全流程。善于用数据定位问题，推动跨职能团队高效协作，关注长期用户体验与业务指标平衡。',
          education: [
            { school: '浙江大学', degree: '本科', major: '信息管理与信息系统', date: '2017.09 - 2021.06',
              description: '主修课程：管理学、数据库原理、用户研究、统计学' }
          ],
          experience: [
            { company: '和风生活科技有限公司', role: '高级产品经理', date: '2022.03 - 至今', location: '北京',
              description: '负责会员体系与增长方向，通过用户分层与权益重构，会员复购率提升 18%\n主导 6 个版本的需求评审与排期，上线准时率保持在 95% 以上\n建立数据看板与埋点规范，核心漏斗转化率提升 12%\n联动运营、设计与研发团队，推动 A/B 实验机制落地' },
            { company: '微光互动', role: '产品助理', date: '2020.07 - 2022.02', location: '上海',
              description: '参与社区产品日常迭代，独立完成 20+ 需求文档与上线验收\n组织用户访谈 40+ 场，输出竞品分析与体验优化报告' }
          ],
          projects: [
            { name: '会员积分体系改版', role: '产品负责人', date: '2023.02 - 2023.09', link: '',
              summary: '面向平台存量会员的积分与权益体系升级，覆盖会员等级、积分获取、兑换及过期提醒等完整链路。',
              description: '重新设计积分获取与兑换规则，打通线上线下权益\n改版后积分核销率提升 27%，会员月活提升 15%' }
          ],
          skills: [
            { category: '产品能力', items: '需求调研 / 原型设计 / 版本管理 / 用户体验优化' },
            { category: '数据与工具', items: '数据分析 / 埋点设计 / Axure / Figma / Excel / SQL' },
            { category: '协作能力', items: '跨团队沟通 / 项目管理 / 方案汇报' }
          ],
          awards: [
            { title: '年度最佳产品奖', date: '2023.12', description: '和风生活科技有限公司' }
          ]
        });
      }
    },
    {
      id: 'sales', name: '市场与销售', desc: '商务拓展 / 客户管理 / 品牌市场',
      build: function () {
        return buildSample({
          basics: { name: '王磊', title: '市场与商务拓展', phone: '137-0013-7000', email: 'wanglei@example.com', city: '深圳', website: '' },
          summary: '6 年 B 端市场与商务拓展经验，擅长客户开发、渠道建设与大客户关系维护。具备从线索获取到签约回款的完整闭环能力，累计完成业绩超额达成。',
          education: [
            { school: '中山大学', degree: '本科', major: '市场营销', date: '2015.09 - 2019.06',
              description: '主修课程：市场营销学、消费者行为学、商务谈判、统计学' }
          ],
          experience: [
            { company: '恒远企业服务有限公司', role: '商务经理', date: '2021.05 - 至今', location: '深圳',
              description: '负责华南区域大客户开发，累计签约 40+ 企业客户，年度业绩达成率 128%\n搭建渠道合作体系，发展代理商 15 家，渠道贡献营收占比提升至 35%\n主导重点客户续约与增购，客户续约率保持在 90% 以上\n定期输出市场竞品与价格策略分析，支撑管理层决策' },
            { company: '卓讯传媒', role: '市场专员', date: '2019.07 - 2021.04', location: '广州',
              description: '策划并执行 12 场行业展会与线下沙龙，累计获客 800+\n负责内容投放与线索跟进，单条线索获取成本下降 20%' }
          ],
          projects: [
            { name: '华南区渠道拓展计划', role: '项目负责人', date: '2022.04 - 2022.12', link: '',
              summary: '为拓展华南区域增量市场，从 0 搭建代理商招募、赋能与激励机制，建立可持续的渠道合作网络。',
              description: '从 0 建立代理商招募、培训与激励体系\n半年内签约 15 家合作伙伴，带来稳定增量线索' }
          ],
          skills: [
            { category: '市场与销售', items: '大客户开发 / 商务谈判 / 渠道管理 / 活动策划' },
            { category: '客户管理', items: 'CRM 运营 / 需求挖掘 / 续约增购 / 客情维护' },
            { category: '工具应用', items: 'Excel / PowerPoint / CRM 系统 / 数据分析' }
          ],
          awards: [
            { title: '年度销售冠军', date: '2023.12', description: '恒远企业服务有限公司' }
          ]
        });
      }
    },
    {
      id: 'education', name: '教育与培训', desc: '教师 / 讲师 / 教研岗位',
      build: function () {
        return buildSample({
          basics: { name: '陈静', title: '语文教师', phone: '136-0013-6000', email: 'chenjing@example.com', city: '杭州', website: '' },
          summary: '5 年基础教育教学与教研经验，擅长课程设计、课堂组织与差异化辅导。注重激发学生兴趣与习惯养成，所带班级成绩与综合表现稳居年级前列。',
          education: [
            { school: '华东师范大学', degree: '本科', major: '汉语言文学（师范）', date: '2016.09 - 2020.06',
              description: '主修课程：教育学、心理学、现代汉语、古代文学、教学论' }
          ],
          experience: [
            { company: '杭州市某实验学校', role: '语文教师 / 班主任', date: '2021.09 - 至今', location: '杭州',
              description: '承担两个班级语文教学任务，年均授课 320+ 课时，学生优秀率提升 14%\n设计分层作业与阅读拓展课程，组织读书分享与写作工作坊 20+ 场\n担任班主任，建立家校沟通机制，班级获评校级优秀班集体\n参与教研组集体备课与校本教材编写，承担青年教师带教工作' },
            { company: '启明教育培训中心', role: '兼职讲师', date: '2020.07 - 2021.06', location: '杭州',
              description: '负责中小学阅读与写作课程授课，累计服务学员 150+，家长满意度 96%' }
          ],
          projects: [
            { name: '整本书阅读课程体系设计', role: '核心成员', date: '2022.09 - 2023.06', link: '',
              summary: '为提升学生整本书阅读深度而设计的校本课程，涵盖分年级书单、导读任务与阅读评价量表。',
              description: '设计分年级阅读书单、导读任务与评价量表\n课程在校内 12 个班级推广，学生阅读理解测评达标率提升 18%' }
          ],
          skills: [
            { category: '教学能力', items: '课程设计 / 课堂管理 / 差异化辅导 / 家校沟通' },
            { category: '教研能力', items: '集体备课 / 命题评估 / 教学案例撰写 / 校本教材开发' },
            { category: '工具应用', items: 'PPT / Word / 教学平台 / 班级管理工具' }
          ],
          awards: [
            { title: '校级优秀教师', date: '2023.09', description: '杭州市某实验学校' },
            { title: '教学基本功大赛一等奖', date: '2022.11', description: '区教育局' }
          ]
        });
      }
    },
    {
      id: 'campus', name: '应届生 / 实习', desc: '校园经历 / 实习 / 社团实践',
      build: function () {
        return buildSample({
          basics: { name: '刘洋', title: '应届毕业生 / 职能方向', phone: '135-0013-5000', email: 'liuyang@example.com', city: '成都', website: '' },
          summary: '本科应届毕业生，具备 2 段实习与丰富的校园组织经验。做事细致、执行力强，能够快速学习并适应团队协作节奏，希望在职能与运营方向持续成长。',
          education: [
            { school: '四川大学', degree: '本科', major: '公共事业管理', date: '2022.09 - 2026.06',
              description: '主修课程：管理学原理、统计学、公共政策、人力资源概论\nGPA 3.6 / 4.0，曾获校级三等奖学金' }
          ],
          experience: [
            { company: '成都某科技有限公司', role: '行政实习生', date: '2025.07 - 2025.12', location: '成都',
              description: '协助完成日常行政事务、会议安排与物资采购，保障 30 人团队正常运转\n整理归档合同与报销单据 200+ 份，差错率为 0\n参与筹备公司年会与团建活动，覆盖 80+ 员工' }
          ],
          projects: [
            { name: '校园志愿服务统筹项目', role: '项目负责人', date: '2024.03 - 2024.11', link: '',
              summary: '统筹校内志愿服务招募、培训与排班的实践活动，对接社区开展常态化公益服务。',
              description: '组织 60 名志愿者完成 8 场社区服务活动，累计服务时长 1200+ 小时\n建立排班与培训流程，志愿者留存率提升至 85%' }
          ],
          skills: [
            { category: '办公技能', items: 'Word / Excel / PowerPoint / 飞书 / 基础数据整理' },
            { category: '通用能力', items: '活动组织 / 沟通协调 / 文档撰写 / 时间管理' },
            { category: '语言能力', items: '英语 CET-6，可阅读英文资料并进行基础书面沟通' }
          ],
          awards: [
            { title: '国家励志奖学金', date: '2024.10', description: '校级评定' },
            { title: '优秀学生干部', date: '2025.05', description: '四川大学' }
          ]
        });
      }
    },
    {
      id: 'tech', name: '技术研发', desc: '开发工程师 / 技术岗位',
      build: function () {
        return buildSample({
          basics: { name: '周航', title: '高级前端工程师', phone: '138-0013-8000', email: 'zhouhang@example.com', city: '上海', website: 'github.com/zhouhang' },
          summary: '5 年前端开发经验，专注于 Web 应用架构与用户体验优化。主导过多个中大型 B 端产品从 0 到 1 的落地，熟悉工程化建设与性能优化，具备良好的跨团队协作与问题排查能力。',
          education: [
            { school: '复旦大学', degree: '本科', major: '软件工程', date: '2016.09 - 2020.06',
              description: '主修课程：数据结构、操作系统、计算机网络、软件工程\nGPA 3.7 / 4.0，连续三年获得校级奖学金' }
          ],
          experience: [
            { company: '星云科技有限公司', role: '高级前端工程师', date: '2021.04 - 至今', location: '上海',
              description: '负责企业数据分析平台的前端架构设计，主导 React + TypeScript 技术栈升级，构建可复用组件库 40+ 个\n优化首屏加载与大数据表格渲染，首屏耗时由 3.2s 降至 1.1s\n搭建 CI/CD 与自动化测试流程，团队发版效率提升约 40%，线上故障率下降 35%\n指导 3 名初级工程师，组织技术分享与代码评审' },
            { company: '青禾网络科技有限公司', role: '前端开发工程师', date: '2020.07 - 2021.03', location: '杭州',
              description: '参与 SaaS 客服系统 Web 端开发与维护，独立完成工单、知识库等核心模块\n配合设计团队统一视觉规范，客户满意度提升 15%' }
          ],
          projects: [
            { name: '企业级可视化 BI 平台', role: '前端负责人', date: '2022.06 - 2023.03', link: '',
              summary: '面向企业客户的数据可视化分析平台，支持拖拽搭建仪表盘与十万级数据的实时报表查询。',
              description: '基于 ECharts 与 React 实现拖拽式仪表盘，支持 20+ 图表类型与自定义主题\n使用 Web Worker 与虚拟滚动处理十万级数据，复杂报表渲染时间控制在 200ms 内\n项目上线后服务 30+ 企业客户，日活跃用户超过 5000' }
          ],
          skills: [
            { category: '前端技术', items: 'JavaScript / TypeScript / React / Vue 3 / Next.js / HTML5 / CSS3' },
            { category: '工程化与工具', items: 'Vite / Webpack / ESLint / Git / Jest / Playwright / CI-CD' },
            { category: '其他能力', items: 'Node.js / MySQL 基础 / 性能调优 / 技术文档撰写' }
          ],
          awards: [
            { title: '年度优秀员工', date: '2023.12', description: '星云科技有限公司' }
          ]
        });
      }
    }
  ];

  function sampleData() {
    return SAMPLE_PRESETS[0].build();
  }

  function normalizeData(raw) {
    const base = blankData();
    if (!raw || typeof raw !== 'object') return base;
    const seenIds = {};
    function uniqueId(candidate) {
      let id = typeof candidate === 'string' && candidate ? candidate : uid();
      while (seenIds[id]) id = uid();
      seenIds[id] = true;
      return id;
    }
    if (raw.settings && typeof raw.settings === 'object') {
      Object.assign(base.settings, raw.settings);
      if (['show', 'placeholder', 'hide'].indexOf(raw.settings.photoMode) === -1) {
        base.settings.photoMode = raw.settings.showPhoto === false ? 'hide' : 'show';
      }
      base.settings.showPhoto = base.settings.photoMode !== 'hide';
    }
    if (raw.basics && typeof raw.basics === 'object') {
      const rb = raw.basics;
      if (typeof rb.name === 'string') base.basics.name = rb.name;
      if (typeof rb.photo === 'string') base.basics.photo = rb.photo;
      if (Array.isArray(rb.infoFields)) {
        base.basics.infoFields = rb.infoFields.map(function (f) {
          return {
            id: uniqueId(f && f.id),
            label: typeof f.label === 'string' ? f.label : '',
            value: typeof f.value === 'string' ? f.value : ''
          };
        });
      }
    }
    if (typeof raw.summary === 'string') base.summary = raw.summary;
    Object.keys(LIST_DEFS).forEach(function (key) {
      if (Array.isArray(raw[key])) {
        base[key] = raw[key].map(function (item) {
          const obj = emptyItem(key);
          if (item && typeof item === 'object') {
            LIST_DEFS[key].fields.forEach(function (f) {
              if (typeof item[f.key] === 'string') obj[f.key] = item[f.key];
            });
          }
          obj.id = uniqueId(item && item.id);
          return obj;
        });
      }
    });
    if (raw.sections && typeof raw.sections === 'object') {
      Object.keys(base.sections).forEach(function (k) {
        const src = raw.sections[k];
        if (src && typeof src === 'object') {
          if (typeof src.title === 'string') base.sections[k].title = src.title;
          if (typeof src.visible === 'boolean') base.sections[k].visible = src.visible;
          if (src.column === 'side' || src.column === 'main') base.sections[k].column = src.column;
        }
      });
    }
    if (raw.customModules && typeof raw.customModules === 'object') {
      Object.keys(raw.customModules).forEach(function (id) {
        const cm = raw.customModules[id];
        if (!cm || typeof cm !== 'object') return;
        base.customModules[id] = {
          title: typeof cm.title === 'string' ? cm.title : '自定义模块',
          visible: cm.visible !== false,
          column: cm.column === 'side' ? 'side' : 'main',
          style: cm.style === 'text' || cm.style === 'entries' ? cm.style : 'bullets',
          content: typeof cm.content === 'string' ? cm.content : '',
          entries: Array.isArray(cm.entries) ? cm.entries.map(function (e) {
            const obj = { id: '', title: '', subtitle: '', date: '', description: '' };
            if (e && typeof e === 'object') {
              Object.keys(obj).forEach(function (k) { if (typeof e[k] === 'string') obj[k] = e[k]; });
            }
            obj.id = uniqueId(e && e.id);
            return obj;
          }) : []
        };
      });
    }
    if (Array.isArray(raw.sectionOrder)) {
      const seen = {};
      base.sectionOrder = raw.sectionOrder.filter(function (k) {
        const valid = !!base.sections[k] || (typeof k === 'string' && k.indexOf(CUSTOM_PREFIX) === 0 && !!base.customModules[k.slice(CUSTOM_PREFIX.length)]);
        if (!valid || seen[k]) return false;
        seen[k] = true;
        return true;
      });
    }
    Object.keys(base.sections).forEach(function (k) {
      if (base.sectionOrder.indexOf(k) === -1) base.sectionOrder.push(k);
    });
    Object.keys(base.customModules).forEach(function (id) {
      const key = CUSTOM_PREFIX + id;
      if (base.sectionOrder.indexOf(key) === -1) base.sectionOrder.push(key);
    });
    return base;
  }

  /* ============ 内容哈希 ============ */
  const CONTENT_KEYS = ['settings', 'basics', 'summary', 'sections', 'sectionOrder', 'customModules',
    'education', 'experience', 'projects', 'skills', 'awards'];

  function stableStringify(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    return '{' + Object.keys(value).sort().map(function (k) {
      return JSON.stringify(k) + ':' + stableStringify(value[k]);
    }).join(',') + '}';
  }

  function computeContentHash(data) {
    const content = {};
    CONTENT_KEYS.forEach(function (k) { content[k] = data[k]; });
    const str = stableStringify(content);
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return ('00000000' + hash.toString(16)).slice(-8);
  }

  function syncMeta(data) {
    data.meta = data.meta || {};
    data.meta.hash = computeContentHash(data);
    return data;
  }

  let state;
  let hasSavedData = false;
  let loadWarning = '';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const expected = parsed && parsed.meta && parsed.meta.hash;
      state = normalizeData(parsed);
      if (typeof expected === 'string' && /^[0-9a-f]{8}$/i.test(expected) && computeContentHash(state) !== expected) {
        loadWarning = '本地数据哈希不一致，内容可能已损坏';
      }
      hasSavedData = true;
    } else {
      state = sampleData();
    }
  } catch (e) {
    state = sampleData();
  }
  syncMeta(state);

  let activeTab = 'basics';
  let currentSampleId = hasSavedData ? '' : 'general';
  let zoom = 1;

  const $ = function (id) { return document.getElementById(id); };
  const editorTabs = $('editorTabs');
  const editorBody = $('editorBody');
  const resumePaper = $('resumePaper');
  const paperStage = $('paperStage');
  const previewScroll = $('previewScroll');
  const saveState = $('saveState');
  const toastEl = $('toast');

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  let lastImportError = '';
  function clearImportError() {
    const box = $('importError');
    if (box) { box.hidden = true; $('importErrorText').textContent = ''; }
  }
  function showImportError(text) {
    const box = $('importError');
    if (!box) return;
    $('importErrorText').textContent = text;
    box.hidden = false;
  }
  $('importErrorCopyBtn').addEventListener('click', function () {
    const text = $('importErrorText').textContent || '';
    if (!text) return;
    const done = function () { showToast('失败详情已复制'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  });
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { showToast('复制失败，请手动选中文字复制'); }
    document.body.removeChild(ta);
  }

  function markDirty() {
    syncMeta(state);
    updateHashBadge();
    saveState.textContent = '有未保存更改';
    saveState.classList.remove('saved');
    saveState.classList.add('dirty');
  }

  function updateHashBadge() {
    const badge = $('hashBadge');
    if (!badge) return;
    badge.textContent = state.meta.hash;
    badge.title = '内容哈希：' + state.meta.hash +
      '\n由简历内容实时计算，内容相同则哈希相同';
  }

  function saveNow() {
    try {
      syncMeta(state);
      updateHashBadge();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      saveState.textContent = '已保存 ' + hh + ':' + mm;
      saveState.classList.remove('dirty');
      saveState.classList.add('saved');
      showToast('已保存到浏览器本地 · ' + state.meta.hash);
    } catch (e) {
      saveState.textContent = '保存失败';
      showToast('保存失败：本地存储空间不足，建议移除头像或导出 JSON 备份');
    }
  }

  /* 输入框高度属于界面偏好，用户拖拽调整后立即记住，不触发简历内容的自动保存 */
  let uiPrefs = { heights: {} };
  try {
    const savedUi = localStorage.getItem(UI_KEY);
    if (savedUi) {
      const parsed = JSON.parse(savedUi);
      if (parsed && typeof parsed === 'object' && parsed.heights && typeof parsed.heights === 'object') {
        uiPrefs.heights = parsed.heights;
      }
    }
  } catch (e) { /* 忽略损坏的界面偏好 */ }

  function saveUiPrefs() {
    try { localStorage.setItem(UI_KEY, JSON.stringify(uiPrefs)); } catch (e) { /* 忽略存储失败 */ }
  }

  function rememberTextareaHeight(el) {
    const key = el && el.dataset && el.dataset.sizeKey;
    if (!key) return false;
    const h = Math.round(el.getBoundingClientRect().height);
    if (!isFinite(h) || h < 76 || h > 900) return false;
    if (uiPrefs.heights[key] === h) return false;
    uiPrefs.heights[key] = h;
    saveUiPrefs();
    return true;
  }

  function applyTextareaHeights(scope) {
    (scope || editorBody).querySelectorAll('textarea[data-size-key]').forEach(function (el) {
      const h = uiPrefs.heights[el.dataset.sizeKey];
      if (typeof h === 'number' && h >= 76 && h <= 900) el.style.height = h + 'px';
    });
  }

  function applyTheme() {
    const s = state.settings;
    document.documentElement.style.setProperty('--accent', s.color);
    const hex = s.color.replace('#', '');
    const rgb = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
    document.documentElement.style.setProperty('--accent-rgb', rgb.join(', '));
    const names = { classic: '经典单栏', sidebar: '现代双栏', minimal: '简约留白' };
    $('styleCurrent').textContent = names[s.template] || '经典单栏';
    $('styleDot').style.background = s.color;
    document.querySelectorAll('.swatch').forEach(function (el) {
      const c = el.dataset.color;
      el.classList.toggle('active', !!c && c.toLowerCase() === s.color.toLowerCase());
    });
    const customColor = $('customColorInput');
    if (customColor) customColor.value = s.color;
  }

  /* ============ 编辑区渲染 ============ */
  function getMeta(key) {
    if (!key) return null;
    if (key.indexOf(CUSTOM_PREFIX) === 0) {
      return state.customModules[key.slice(CUSTOM_PREFIX.length)] || null;
    }
    return state.sections[key] || null;
  }

  function renderTabs() {
    const tabs = [{ id: 'basics', label: '基本信息', visible: true, sortable: false }].concat(
      state.sectionOrder.map(function (key) {
        const meta = getMeta(key);
        return meta ? { id: key, label: meta.title, visible: meta.visible, sortable: true } : null;
      }).filter(Boolean)
    );
    editorTabs.innerHTML = tabs.map(function (t) {
      return '<button class="editor-tab' + (activeTab === t.id ? ' active' : '') + (t.visible ? '' : ' tab-hidden') + '"' +
        (t.sortable ? ' draggable="true" data-drag-key="' + esc(t.id) + '"' : '') +
        ' data-action="tab" data-tab="' + esc(t.id) + '" title="' + (t.sortable ? '点击编辑，拖动可调整顺序' : '编辑基本信息') + '">' + esc(t.label) + '</button>';
    }).join('') +
      '<button class="editor-tab-add" data-action="add-custom" title="立即新增一个自定义模块">+ 新模块</button>' +
      '<button class="editor-tab-manage' + (!$('modulePanel').hidden ? ' active' : '') + '" data-action="open-modules" title="打开模块管理">模块管理</button>';
  }

  function fieldHtml(field, value, attrs, sizeKey) {
    const id = 'f-' + Math.random().toString(36).slice(2, 8);
    const fullClass = field.full ? ' full' : '';
    const common = attrs + ' data-field="' + field.key + '"';
    let control;
    if (field.type === 'textarea') {
      const cls = field.textareaClass ? ' class="' + field.textareaClass + '"' : '';
      const sizeAttr = sizeKey ? ' data-size-key="' + esc(sizeKey) + '"' : '';
      control = '<textarea id="' + id + '"' + cls + ' placeholder="' + esc(field.placeholder || '') + '"' + common + sizeAttr + '>' + esc(value) + '</textarea>';
    } else {
      control = '<input id="' + id + '" type="text" value="' + esc(value) + '" placeholder="' + esc(field.placeholder || '') + '"' + common + ' />';
    }
    return '<div class="field' + fullClass + '">' +
      '<label for="' + id + '">' + esc(field.label) + '</label>' + control +
      (field.hint ? '<span class="field-hint">' + esc(field.hint) + '</span>' : '') +
      '</div>';
  }

  function renderBasicsPanel() {
    const b = state.basics;
    const photoMode = state.settings.photoMode || (state.settings.showPhoto ? 'show' : 'hide');
    const modeButtons = [
      { value: 'show', label: '显示' },
      { value: 'placeholder', label: '隐藏并占位' },
      { value: 'hide', label: '完全隐藏' }
    ].map(function (o) {
      return '<button class="radio-pill' + (photoMode === o.value ? ' active' : '') + '" data-action="setting" data-key="photoMode" data-value="' + o.value + '">' + o.label + '</button>';
    }).join('');
    const photoHtml = '<div class="photo-upload">' +
      '<div class="field"><label>头像显示</label><div class="radio-row">' + modeButtons + '</div>' +
        '<span class="field-hint">' + (photoMode === 'placeholder'
          ? '不显示照片，但保留头像区域的位置与留白'
          : photoMode === 'hide' ? '简历中不显示头像，也不占位置' : '照片将显示在简历顶部') + '</span></div>' +
      (photoMode !== 'hide'
        ? '<div class="photo-body">' +
            '<div class="photo-preview">' + (b.photo ? '<img src="' + esc(b.photo) + '" alt="头像" />' : '无头像') + '</div>' +
            '<div class="photo-actions">' +
              '<button class="btn btn-ghost btn-sm" data-action="photo-upload">上传证件照</button>' +
              (b.photo ? '<button class="link-btn danger" data-action="photo-clear">移除头像</button>' : '') +
              '<span>' + (photoMode === 'placeholder' ? '当前为占位模式，照片不会显示' : '建议 JPG/PNG，小于 2MB') + '</span>' +
            '</div>' +
          '</div>'
        : '') +
      '</div>';
    const fields = b.infoFields || [];
    const rows = fields.map(function (f, idx) {
      return '<div class="info-row" data-info-row-id="' + esc(f.id) + '">' +
        '<input type="text" class="info-label-input" value="' + esc(f.label) + '" placeholder="标签" data-info-id="' + esc(f.id) + '" data-info-prop="label" aria-label="信息标签" />' +
        '<input type="text" class="info-value-input" value="' + esc(f.value) + '" placeholder="内容" data-info-id="' + esc(f.id) + '" data-info-prop="value" aria-label="信息内容" />' +
        '<div class="info-row-actions">' +
          '<button class="mini-btn" data-action="info-move" data-id="' + esc(f.id) + '" data-dir="-1" title="上移"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button class="mini-btn" data-action="info-move" data-id="' + esc(f.id) + '" data-dir="1" title="下移"' + (idx === fields.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button class="mini-btn del" data-action="info-remove" data-id="' + esc(f.id) + '" title="删除">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="panel-head"><div><h3 class="panel-title">基本信息</h3>' +
      '<p class="panel-desc">姓名独占一行，其余信息按列对齐，可自由增删与改名</p></div></div>' +
      photoHtml +
      fieldHtml({ key: 'name', label: '姓名', placeholder: '如：张明', full: true }, b.name, 'data-single="basics"') +
      '<div class="field">' +
        '<label>信息项</label>' +
        '<div class="info-list">' + rows + '</div>' +
        '<button class="add-btn" data-action="info-add">+ 添加信息项</button>' +
      '</div>' +
      '<div class="field">' +
        '<label>常用标签（点击新增一项）</label>' +
        '<div class="quick-titles">' + INFO_PRESETS.map(function (t) {
          return '<button class="quick-chip" data-action="info-preset" data-label="' + esc(t) + '">' + esc(t) + '</button>';
        }).join('') + '</div>' +
      '</div>';
  }

  function renderSummaryPanel() {
    return '<div class="panel-head"><div><h3 class="panel-title">个人简介</h3>' +
      '<p class="panel-desc">用 2–4 句话概括经验、核心优势与目标</p></div></div>' +
      '<div class="field">' +
        '<label for="summaryInput">简介内容</label>' +
        '<textarea id="summaryInput" class="textarea-xl" data-single="summary" data-field="value" data-size-key="summary" placeholder="简要介绍你的工作年限、擅长领域与核心成果…">' + esc(state.summary) + '</textarea>' +
      '</div>';
  }

  function renderListPanel(key) {
    const def = LIST_DEFS[key];
    const items = state[key];
    const cards = items.map(function (item, idx) {
      const fields = def.fields.map(function (f) {
        const sizeKey = f.type === 'textarea' ? 'list:' + key + ':' + (item.id || idx) + ':' + f.key : '';
        return fieldHtml(f, item[f.key] || '', 'data-list="' + key + '" data-index="' + idx + '"', sizeKey);
      }).join('');
      const label = item[def.fields[0].key] || (def.title + ' ' + (idx + 1));
      return '<div class="item-card" data-item-id="' + esc(item.id || idx) + '">' +
        '<div class="item-card-head">' +
          '<span class="item-card-title">' + (idx + 1) + '. ' + esc(label) + '</span>' +
          '<div class="item-card-actions">' +
            '<button class="mini-btn" data-action="move" data-list="' + key + '" data-index="' + idx + '" data-dir="-1" title="上移"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button class="mini-btn" data-action="move" data-list="' + key + '" data-index="' + idx + '" data-dir="1" title="下移"' + (idx === items.length - 1 ? ' disabled' : '') + '>↓</button>' +
            '<button class="mini-btn del" data-action="remove" data-list="' + key + '" data-index="' + idx + '" title="删除">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="field-grid">' + fields + '</div>' +
      '</div>';
    }).join('');
    return '<div class="panel-head"><div><h3 class="panel-title">' + def.title + '</h3>' +
      '<p class="panel-desc">可添加多条，支持上下调整顺序</p></div></div>' +
      cards +
      '<button class="add-btn" data-action="add" data-list="' + key + '">' + def.addLabel + '</button>';
  }

  function renderStylePanel() {
    const s = state.settings;
    const templateOptions = [
      { value: 'classic', label: '经典单栏' },
      { value: 'sidebar', label: '现代双栏' },
      { value: 'minimal', label: '简约留白' }
    ];
    const html = '<div class="field"><label>简历模板</label><div class="radio-row">' +
        templateOptions.map(function (o) {
          return '<button class="radio-pill' + (s.template === o.value ? ' active' : '') + '" data-action="setting" data-key="template" data-value="' + o.value + '">' + o.label + '</button>';
        }).join('') +
      '</div>' + (s.template === 'sidebar' ? '<span class="field-hint">双栏模板下可在「模块管理」中指定每个模块位于左栏或右栏</span>' : '') + '</div>' +
      '<div class="field"><label>主题色</label><div class="radio-row">' +
        COLORS.map(function (c) {
          return '<button class="swatch' + (s.color.toLowerCase() === c.toLowerCase() ? ' active' : '') + '" data-color="' + c + '" data-action="setting" data-key="color" data-value="' + c + '" style="background:' + c + '" title="' + c + '"></button>';
        }).join('') +
        '<label class="custom-color" title="自定义主题色"><input type="color" id="customColorInput" value="' + esc(s.color) + '" /><span>自定义</span></label>' +
      '</div></div>' +
      '<div class="field"><label>字体风格</label><div class="radio-row">' +
        '<button class="radio-pill' + (s.font === 'sans' ? ' active' : '') + '" data-action="setting" data-key="font" data-value="sans">无衬线（现代）</button>' +
        '<button class="radio-pill' + (s.font === 'serif' ? ' active' : '') + '" data-action="setting" data-key="font" data-value="serif">衬线（正式）</button>' +
      '</div><span class="field-hint">' + (s.font === 'serif'
        ? '英文 Georgia / Times New Roman，中文宋体 / 思源宋体'
        : '英文 Helvetica / Segoe UI / Arial，中文苹方 / 微软雅黑') + '</span></div>' +
      '<div class="field"><label>排版密度</label><div class="radio-row">' +
        '<button class="radio-pill' + (s.density === 'normal' ? ' active' : '') + '" data-action="setting" data-key="density" data-value="normal">标准</button>' +
        '<button class="radio-pill' + (s.density === 'compact' ? ' active' : '') + '" data-action="setting" data-key="density" data-value="compact">紧凑</button>' +
      '</div></div>';
    $('stylePanelBody').innerHTML = html;
  }

  function moduleToolbar(key) {
    const meta = getMeta(key);
    if (!meta) return '';
    const order = state.sectionOrder;
    const idx = order.indexOf(key);
    const isCustom = key.indexOf(CUSTOM_PREFIX) === 0;
    const isSidebar = state.settings.template === 'sidebar';
    return '<div class="module-bar">' +
      '<div class="module-bar-top">' +
        '<span class="module-bar-label">模块设置</span>' +
        '<input class="module-bar-title" type="text" value="' + esc(meta.title) + '" data-module-title="' + esc(key) + '" aria-label="模块名称" />' +
      '</div>' +
      '<div class="module-bar-actions">' +
        '<button class="bar-btn" data-action="module-move" data-key="' + esc(key) + '" data-dir="-1"' + (idx <= 0 ? ' disabled' : '') + '>↑ 前移</button>' +
        '<button class="bar-btn" data-action="module-move" data-key="' + esc(key) + '" data-dir="1"' + (idx >= order.length - 1 ? ' disabled' : '') + '>↓ 后移</button>' +
        '<button class="bar-btn' + (meta.visible ? '' : ' bar-btn-off') + '" data-action="module-toggle" data-key="' + esc(key) + '">' + (meta.visible ? '显示中' : '已隐藏') + '</button>' +
        (isSidebar ? '<button class="bar-btn" data-action="module-column" data-key="' + esc(key) + '">' + (meta.column === 'side' ? '位于左栏' : '位于右栏') + '</button>' : '') +
        (isCustom ? '<button class="bar-btn danger" data-action="module-remove" data-key="' + esc(key) + '">删除模块</button>' : '') +
      '</div>' +
    '</div>';
  }

  /* 滚动位置管理：重渲染时按操作语义保持位置或锚定，避免跳回顶部 */
  function relativeTop(el) {
    return el.getBoundingClientRect().top - editorBody.getBoundingClientRect().top + editorBody.scrollTop;
  }

  function ensureVisible(el) {
    if (!el) return;
    const viewTop = editorBody.scrollTop;
    const viewH = editorBody.clientHeight;
    const top = relativeTop(el);
    const bottom = top + el.getBoundingClientRect().height;
    // 仅在目标完全不在视口内时做最小滚动；部分可见时保留锚点对齐
    if (bottom <= viewTop) editorBody.scrollTop = Math.max(0, top - 24);
    else if (top >= viewTop + viewH) editorBody.scrollTop = Math.max(0, bottom - viewH + 24);
  }

  function renderEditor(options) {
    const opts = options || {};
    const mode = opts.scroll || 'top';
    const prevTop = editorBody.scrollTop;
    const anchorSel = opts.anchor;
    const oldAnchor = mode === 'anchor' && anchorSel ? editorBody.querySelector(anchorSel) : null;
    const oldAnchorRel = oldAnchor ? relativeTop(oldAnchor) : 0;

    renderTabs();
    let html;
    if (activeTab === 'basics') html = renderBasicsPanel();
    else if (activeTab === 'summary') html = renderSummaryPanel();
    else if (activeTab.indexOf(CUSTOM_PREFIX) === 0) html = renderCustomPanel(activeTab);
    else html = renderListPanel(activeTab);
    if (activeTab !== 'basics' && getMeta(activeTab)) html = moduleToolbar(activeTab) + html;
    editorBody.innerHTML = html;
    applyTextareaHeights();

    if (mode === 'keep') {
      editorBody.scrollTop = prevTop;
    } else if (mode === 'anchor' && oldAnchor) {
      const newAnchor = editorBody.querySelector(anchorSel);
      if (newAnchor) editorBody.scrollTop = Math.max(0, prevTop + (relativeTop(newAnchor) - oldAnchorRel));
      else editorBody.scrollTop = prevTop;
    } else {
      editorBody.scrollTop = 0;
    }
    if (opts.reveal) ensureVisible(editorBody.querySelector(opts.reveal));
  }

  const QUICK_MODULE_TITLES = ['论文与著作', '作品集', '语言能力', '实习经历', '社团经历', '志愿经历', '培训经历', '客户案例', '发表专利'];

  function renderCustomEntries(id, cm) {
    const entries = cm.entries || [];
    const fields = [
      { key: 'title', label: '标题', placeholder: '如：论文名称 / 作品名称 / 活动名称' },
      { key: 'subtitle', label: '副标题', placeholder: '如：发表刊物 / 合作方 / 担任角色' },
      { key: 'date', label: '时间', placeholder: '如：2023.06' },
      { key: 'description', label: '补充说明', type: 'textarea', full: true, textareaClass: 'textarea-mid', placeholder: '每行写一条，自动生成项目符号' }
    ];
    const cards = entries.map(function (entry, idx) {
      return '<div class="item-card" data-entry-card-id="' + esc(entry.id || idx) + '">' +
        '<div class="item-card-head">' +
          '<span class="item-card-title">' + (idx + 1) + '. ' + esc(entry.title || '新条目') + '</span>' +
          '<div class="item-card-actions">' +
            '<button class="mini-btn" data-action="entry-move" data-id="' + esc(id) + '" data-index="' + idx + '" data-dir="-1" title="上移"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button class="mini-btn" data-action="entry-move" data-id="' + esc(id) + '" data-index="' + idx + '" data-dir="1" title="下移"' + (idx === entries.length - 1 ? ' disabled' : '') + '>↓</button>' +
            '<button class="mini-btn del" data-action="entry-remove" data-id="' + esc(id) + '" data-index="' + idx + '" title="删除">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="field-grid">' + fields.map(function (f) {
          const sizeKey = f.type === 'textarea' ? 'custom:' + id + ':entry:' + (entry.id || idx) + ':' + f.key : '';
          return fieldHtml(f, entry[f.key] || '', 'data-entry-id="' + esc(id) + '" data-entry-index="' + idx + '"', sizeKey);
        }).join('') + '</div>' +
      '</div>';
    }).join('');
    return cards + '<button class="add-btn" data-action="entry-add" data-id="' + esc(id) + '">+ 添加条目</button>';
  }

  function renderCustomPanel(key) {
    const id = key.slice(CUSTOM_PREFIX.length);
    const cm = state.customModules[id];
    if (!cm) return '<p class="panel-desc">模块不存在或已被删除。</p>';
    return '<div class="panel-head"><div><h3 class="panel-title">' + esc(cm.title || '自定义模块') + '</h3>' +
      '<p class="panel-desc">在上方「模块设置」中修改标题与顺序，也可点下方快捷标题</p></div></div>' +
      '<div class="field"><label>常用模块标题（点击套用）</label><div class="quick-titles">' +
        QUICK_MODULE_TITLES.map(function (t) {
          return '<button class="quick-chip' + (cm.title === t ? ' active' : '') + '" data-action="custom-title-preset" data-id="' + esc(id) + '" data-title="' + esc(t) + '">' + esc(t) + '</button>';
        }).join('') +
      '</div></div>' +
      '<div class="field"><label>内容形式</label><div class="radio-row">' +
        '<button class="radio-pill' + (cm.style === 'bullets' ? ' active' : '') + '" data-action="custom-style" data-id="' + esc(id) + '" data-style="bullets">要点列表</button>' +
        '<button class="radio-pill' + (cm.style === 'entries' ? ' active' : '') + '" data-action="custom-style" data-id="' + esc(id) + '" data-style="entries">条目列表</button>' +
        '<button class="radio-pill' + (cm.style === 'text' ? ' active' : '') + '" data-action="custom-style" data-id="' + esc(id) + '" data-style="text">段落文本</button>' +
      '</div></div>' +
      (cm.style === 'entries'
        ? renderCustomEntries(id, cm)
        : '<div class="field"><label>内容</label>' +
          '<textarea class="textarea-xl" data-custom-id="' + esc(id) + '" data-custom-field="content" data-size-key="custom:' + esc(id) + ':content" placeholder="每行写一条内容…">' + esc(cm.content) + '</textarea>' +
          '<span class="field-hint">要点列表每行生成一条项目符号；段落文本保留换行</span></div>');
  }

  function renderModulePanel() {
    const isSidebar = state.settings.template === 'sidebar';
    const rows = state.sectionOrder.map(function (key, idx) {
      const m = getMeta(key);
      if (!m) return '';
      const isCustom = key.indexOf(CUSTOM_PREFIX) === 0;
      return '<div class="module-row' + (m.visible ? '' : ' hidden-row') + '" data-drag-key="' + esc(key) + '">' +
        '<div class="module-row-top">' +
          '<span class="drag-handle" draggable="true" title="按住拖拽排序">⠿</span>' +
          '<input class="module-title-input" type="text" value="' + esc(m.title) + '" data-module-title="' + esc(key) + '" aria-label="模块名称" />' +
          '<button class="col-tag' + (m.visible ? ' active' : '') + '" data-action="module-toggle" data-key="' + esc(key) + '">' + (m.visible ? '显示' : '隐藏') + '</button>' +
        '</div>' +
        '<div class="module-row-bottom">' +
          '<span class="module-order-num">' + (idx + 1) + '</span>' +
          '<button class="bar-btn" data-action="module-move" data-key="' + esc(key) + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + '>↑ 上移</button>' +
          '<button class="bar-btn" data-action="module-move" data-key="' + esc(key) + '" data-dir="1"' + (idx === state.sectionOrder.length - 1 ? ' disabled' : '') + '>↓ 下移</button>' +
          (isSidebar ? '<button class="bar-btn' + (m.column === 'side' ? ' active' : '') + '" data-action="module-column" data-key="' + esc(key) + '">' + (m.column === 'side' ? '左栏' : '右栏') + '</button>' : '') +
          (isCustom ? '<button class="bar-btn danger" data-action="module-remove" data-key="' + esc(key) + '">删除</button>' : '') +
        '</div>' +
      '</div>';
    }).join('');
    $('modulePanelBody').innerHTML =
      '<p class="popover-tip">拖动 ⠿ 或点「上移 / 下移」调整顺序；隐藏后内容仍保留。' +
      (isSidebar ? '双栏模板下可用「左栏 / 右栏」分配位置。' : '') + '</p>' +
      '<div class="module-list" id="moduleList">' + rows + '</div>' +
      '<div class="module-panel-foot">' +
        '<button class="module-add-btn" data-action="module-add">+ 添加自定义模块</button>' +
        '<button class="link-btn" data-action="module-default-order">恢复默认顺序</button>' +
      '</div>';
  }

  function refreshEditorForModule() {
    renderEditor({ scroll: 'keep' });
  }

  function toggleModuleVisible(key) {
    const meta = getMeta(key);
    if (!meta) return;
    meta.visible = !meta.visible;
    renderPreview();
    renderModulePanel();
    refreshEditorForModule();
    markDirty();
    showToast(meta.visible ? '已显示：' + meta.title : '已隐藏：' + meta.title);
  }

  function toggleModuleColumn(key) {
    const meta = getMeta(key);
    if (!meta) return;
    meta.column = meta.column === 'side' ? 'main' : 'side';
    renderPreview();
    renderModulePanel();
    refreshEditorForModule();
    markDirty();
    showToast('已移至' + (meta.column === 'side' ? '左栏：' : '右栏：') + meta.title);
  }

  function resetModuleOrder() {
    const custom = state.sectionOrder.filter(function (k) { return k.indexOf(CUSTOM_PREFIX) === 0; });
    state.sectionOrder = DEFAULT_ORDER.slice().concat(custom);
    renderPreview();
    renderModulePanel();
    refreshEditorForModule();
    markDirty();
    showToast('已恢复默认模块顺序');
  }

  function reorderModule(key, dir) {
    const idx = state.sectionOrder.indexOf(key);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= state.sectionOrder.length) return;
    const tmp = state.sectionOrder[idx];
    state.sectionOrder[idx] = state.sectionOrder[next];
    state.sectionOrder[next] = tmp;
    renderPreview();
    renderModulePanel();
    refreshEditorForModule();
    markDirty();
  }

  function moveModuleBefore(fromKey, toKey) {
    if (fromKey === toKey) return;
    const order = state.sectionOrder;
    const from = order.indexOf(fromKey);
    if (from < 0) return;
    order.splice(from, 1);
    const to = order.indexOf(toKey);
    order.splice(to < 0 ? order.length : to, 0, fromKey);
    renderPreview();
    renderModulePanel();
    refreshEditorForModule();
    markDirty();
    showToast('模块顺序已更新');
  }

  function addCustomModule() {
    const id = 'm' + Math.random().toString(36).slice(2, 8);
    state.customModules[id] = { title: '自定义模块', visible: true, column: 'main', style: 'bullets', content: '', entries: [] };
    const key = CUSTOM_PREFIX + id;
    state.sectionOrder.push(key);
    activeTab = key;
    renderEditor();
    renderPreview();
    renderModulePanel();
    markDirty();
    setPopover(null);
    showToast('已添加自定义模块');
  }

  function removeModule(key) {
    const meta = getMeta(key);
    if (!meta) return;
    if (!confirm('确定删除模块「' + meta.title + '」吗？')) return;
    const switchedTab = activeTab === key;
    state.sectionOrder = state.sectionOrder.filter(function (k) { return k !== key; });
    if (key.indexOf(CUSTOM_PREFIX) === 0) {
      delete state.customModules[key.slice(CUSTOM_PREFIX.length)];
    }
    if (switchedTab) activeTab = 'basics';
    renderEditor({ scroll: switchedTab ? 'top' : 'keep' });
    renderPreview();
    renderModulePanel();
    markDirty();
    showToast('模块已删除');
  }

  /* ============ 预览渲染 ============ */
  function bullets(text) {
    const lines = String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) return '';
    return '<ul class="r-bullets">' + lines.map(function (line) {
      const clean = line.replace(/^(?:[-•*·]\s*|\d+[.、)]\s*)/, '');
      return '<li>' + esc(clean) + '</li>';
    }).join('') + '</ul>';
  }

  function plainText(text) {
    const lines = String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    return lines.length ? '<p class="r-plain">' + lines.map(esc).join('<br />') + '</p>' : '';
  }

  function contactList() {
    const fields = (state.basics.infoFields || []).filter(function (f) {
      return (f.label && f.label.trim()) || (f.value && f.value.trim());
    });
    if (!fields.length) return '';
    return '<div class="r-info-grid">' + fields.map(function (f) {
      const label = (f.label || '').trim();
      const value = (f.value || '').trim();
      return '<div class="r-info-col">' +
        (label ? '<span class="r-info-label">' + esc(label) + '：</span>' : '') +
        (value ? '<span class="r-info-value">' + esc(value) + '</span>' : '') +
      '</div>';
    }).join('') + '</div>';
  }

  function photoHtml() {
    const mode = state.settings.photoMode || (state.settings.showPhoto ? 'show' : 'hide');
    if (mode === 'hide') return '';
    if (mode === 'placeholder') return '<div class="r-photo r-photo-placeholder" aria-hidden="true"></div>';
    return state.basics.photo
      ? '<div class="r-photo"><img src="' + esc(state.basics.photo) + '" alt="证件照" /></div>'
      : '';
  }

  function section(title, inner) {
    if (!inner) return '';
    return '<section class="r-section"><h2 class="r-sec-title">' + esc(title) + '</h2>' + inner + '</section>';
  }

  function educationItems(compact) {
    return state.education.map(function (it) {
      const main = [it.school, it.degree, it.major].filter(Boolean).map(esc).join(' · ');
      return '<div class="r-item">' +
        '<div class="r-item-head"><div class="r-item-main">' +
          (it.school ? '<span class="r-org">' + esc(it.school) + '</span>' : '') +
          (it.degree || it.major ? '<span class="r-sub">' + [it.degree, it.major].filter(Boolean).map(esc).join(' · ') + '</span>' : '') +
        '</div>' + (it.date ? '<span class="r-date">' + esc(it.date) + '</span>' : '') + '</div>' +
        (compact ? plainText(it.description) : bullets(it.description)) +
      '</div>';
    }).join('');
  }

  function experienceItems() {
    return state.experience.map(function (it) {
      return '<div class="r-item">' +
        '<div class="r-item-head"><div class="r-item-main">' +
          (it.company ? '<span class="r-org">' + esc(it.company) + '</span>' : '') +
          (it.role ? '<span class="r-sub">' + esc(it.role) + '</span>' : '') +
          (it.location ? '<span class="r-extra">| ' + esc(it.location) + '</span>' : '') +
        '</div>' + (it.date ? '<span class="r-date">' + esc(it.date) + '</span>' : '') + '</div>' +
        bullets(it.description) +
      '</div>';
    }).join('');
  }

  function projectItems() {
    return state.projects.map(function (it) {
      return '<div class="r-item">' +
        '<div class="r-item-head"><div class="r-item-main">' +
          (it.name ? '<span class="r-org">' + esc(it.name) + '</span>' : '') +
          (it.role ? '<span class="r-sub">' + esc(it.role) + '</span>' : '') +
          (it.link ? '<span class="r-extra">' + esc(it.link) + '</span>' : '') +
        '</div>' + (it.date ? '<span class="r-date">' + esc(it.date) + '</span>' : '') + '</div>' +
        plainText(it.summary) +
        bullets(it.description) +
      '</div>';
    }).join('');
  }

  function skillItems() {
    return state.skills.map(function (it) {
      if (!it.category && !it.items) return '';
      return '<div class="r-skill-row">' +
        (it.category ? '<span class="r-skill-cat">' + esc(it.category) + '：</span>' : '') +
        '<span class="r-skill-val">' + esc(it.items || '') + '</span>' +
      '</div>';
    }).join('');
  }

  function awardItems() {
    return state.awards.map(function (it) {
      return '<div class="r-item">' +
        '<div class="r-item-head"><div class="r-item-main">' +
          (it.title ? '<span class="r-org">' + esc(it.title) + '</span>' : '') +
          (it.description ? '<span class="r-extra">' + esc(it.description) + '</span>' : '') +
        '</div>' + (it.date ? '<span class="r-date">' + esc(it.date) + '</span>' : '') + '</div>' +
      '</div>';
    }).join('');
  }

  function renderSectionBody(key) {
    if (key === 'summary') return plainText(state.summary);
    if (key === 'experience') return experienceItems();
    if (key === 'projects') return projectItems();
    if (key === 'education') return educationItems(state.settings.template === 'sidebar');
    if (key === 'skills') return skillItems();
    if (key === 'awards') return awardItems();
    if (key.indexOf(CUSTOM_PREFIX) === 0) {
      const cm = state.customModules[key.slice(CUSTOM_PREFIX.length)];
      if (!cm) return '';
      if (cm.style === 'entries') return customEntryItems(cm.entries);
      return cm.style === 'text' ? plainText(cm.content) : bullets(cm.content);
    }
    return '';
  }

  function customEntryItems(entries) {
    return (entries || []).map(function (it) {
      return '<div class="r-item">' +
        '<div class="r-item-head"><div class="r-item-main">' +
          (it.title ? '<span class="r-org">' + esc(it.title) + '</span>' : '') +
          (it.subtitle ? '<span class="r-sub">' + esc(it.subtitle) + '</span>' : '') +
        '</div>' + (it.date ? '<span class="r-date">' + esc(it.date) + '</span>' : '') + '</div>' +
        bullets(it.description) +
      '</div>';
    }).join('');
  }

  function renderOrderedSections(column) {
    return state.sectionOrder.map(function (key) {
      const meta = getMeta(key);
      if (!meta || !meta.visible) return '';
      if (column && meta.column !== column) return '';
      return section(meta.title, renderSectionBody(key));
    }).join('');
  }

  function buildResumeMarkup() {
    const s = state.settings;
    const b = state.basics;
    const className = 'resume-paper template-' + s.template +
      ' paper-font-' + s.font +
      (s.density === 'compact' ? ' paper-density-compact' : '');
    let inner;
    if (s.template === 'sidebar') {
      inner =
        '<div class="r-side">' +
          photoHtml() +
          '<h1 class="r-name">' + esc(b.name || '你的姓名') + '</h1>' +
          contactList() +
          renderOrderedSections('side') +
        '</div>' +
        '<div class="r-main">' +
          renderOrderedSections('main') +
        '</div>';
    } else {
      inner =
        '<header class="r-header">' +
          '<div class="r-identity">' +
            '<h1 class="r-name">' + esc(b.name || '你的姓名') + '</h1>' +
            contactList() +
          '</div>' +
          photoHtml() +
        '</header>' +
        renderOrderedSections(null);
    }
    return { className: className, inner: inner };
  }

  function renderPreview() {
    const markup = buildResumeMarkup();
    resumePaper.className = markup.className;
    resumePaper.innerHTML = markup.inner;
  }

  /* ============ 缩放 ============ */
  function setZoom(value) {
    zoom = Math.max(0.4, Math.min(1.2, Math.round(value * 100) / 100));
    paperStage.style.zoom = zoom;
    $('zoomValue').textContent = Math.round(zoom * 100) + '%';
  }

  function fitWidth() {
    const avail = previewScroll.clientWidth - 56;
    setZoom(avail / 794);
  }

  /* ============ 新窗口预览 / 浏览器自带打印 ============ */
  function collectStylesheetCss() {
    let css = '';
    try {
      for (let i = 0; i < document.styleSheets.length; i++) {
        const rules = document.styleSheets[i].cssRules;
        if (!rules) continue;
        for (let j = 0; j < rules.length; j++) css += rules[j].cssText + '\n';
      }
    } catch (e) { /* 某些本地打开方式下读取 cssRules 会受限 */ }
    return css;
  }

  function previewWindowCss() {
    const s = state.settings;
    const hex = s.color.replace('#', '');
    const rgb = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)].join(', ');
    return [
      ':root { --accent: ' + s.color + '; --accent-rgb: ' + rgb + '; }',
      'html, body { height: auto; min-height: 100%; margin: 0; padding: 0; background: #e8ecf2; }',
      '.print-bar {',
      '  position: sticky; top: 0; z-index: 20;',
      '  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 18px;',
      '  padding: 11px 20px; background: #1f2937; color: #f9fafb;',
      '  font: 12.5px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;',
      '}',
      '.print-bar-left { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 16px; }',
      '.print-bar-title { font-size: 13px; font-weight: 700; white-space: nowrap; }',
      '.print-bar-tip { font-size: 12px; color: #d1d5db; }',
      '.print-bar-tip kbd {',
      '  background: #374151; border: 1px solid #4b5563; border-radius: 4px;',
      '  padding: 1px 5px; font: 11px/1.4 ui-monospace, Menlo, Consolas, monospace; color: #fff;',
      '}',
      '.print-bar-actions { display: flex; align-items: center; gap: 8px; }',
      '.print-bar-btn {',
      '  border: 1px solid rgba(255,255,255,.28); background: transparent; color: #fff;',
      '  border-radius: 6px; padding: 6px 12px; font-size: 12px; cursor: pointer;',
      '}',
      '.print-bar-btn.primary { background: #fff; color: #1f2937; border-color: #fff; font-weight: 600; }',
      '.print-bar-btn:hover { filter: brightness(1.08); }',
      '.preview-stage { display: flex; flex-direction: column; align-items: center; gap: 22px; padding: 26px 16px 64px; }',
      '.preview-sheet {',
      '  width: 210mm; min-height: 297mm; padding: 12mm 0; background-color: #fff;',
      '  background-image:',
      '    repeating-linear-gradient(to bottom, rgba(15,23,42,.035) 0, rgba(15,23,42,.035) 12mm, transparent 12mm, transparent 297mm),',
      '    repeating-linear-gradient(to bottom, transparent 0, transparent calc(297mm - 1px), rgba(15,23,42,.14) calc(297mm - 1px), rgba(15,23,42,.14) 297mm);',
      '  box-shadow: 0 10px 34px rgba(15,23,42,.16);',
      '}',
      '.preview-sheet .resume-paper { width: 210mm; min-height: 273mm; margin: 0; box-shadow: none; overflow: visible; padding-top: 0 !important; padding-bottom: 0 !important; }',
      '.preview-sheet .resume-paper.template-sidebar .r-side,',
      '.preview-sheet .resume-paper.template-sidebar .r-main { padding-top: 0 !important; }',
      '@page { size: A4; margin: 12mm 0; }',
      '@media print {',
      '  html, body { height: auto; background: #fff !important; margin: 0 !important; padding: 0 !important; }',
      '  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }',
      '  .print-bar { display: none !important; }',
      '  .preview-stage { display: block !important; padding: 0 !important; }',
      '  .preview-sheet { width: 210mm !important; min-height: 0 !important; padding: 0 !important; background: none !important; box-shadow: none !important; }',
      '  .preview-sheet .resume-paper { width: 210mm !important; min-height: 0 !important; box-shadow: none !important; overflow: visible !important; padding-top: 0 !important; padding-bottom: 0 !important; }',
      '  .r-header { break-inside: avoid; break-after: avoid; }',
      '  .r-sec-title { break-after: avoid; }',
      '  .r-item-head { break-after: avoid; }',
      '  .r-bullets li, .r-skill-row, .r-info-col { break-inside: avoid; }',
      '  .r-plain, .r-bullets { orphans: 2; widows: 2; }',
      '}'
    ].join('\n');
  }

  function openPrintPreview() {
    const win = window.open('', '_blank');
    if (!win) {
      showToast('新窗口被浏览器拦截，请允许弹出窗口后重试');
      return;
    }
    const markup = buildResumeMarkup();
    const cssUrl = new URL('styles.css', location.href).href;
    const baseCss = collectStylesheetCss();
    const doc =
      '<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="UTF-8" />' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
      '<title>简历预览 - ' + esc(state.basics.name || '未命名') + '</title>' +
      '<link rel="stylesheet" href="' + esc(cssUrl) + '" />' +
      (baseCss.indexOf('.resume-paper') !== -1 ? '<style>' + baseCss + '</style>' : '') +
      '<style>' + previewWindowCss() + '</style>' +
      '</head><body>' +
      '<div class="print-bar">' +
        '<div class="print-bar-left">' +
          '<span class="print-bar-title">简历预览 · A4</span>' +
          '<span class="print-bar-tip">按 <kbd>Ctrl</kbd>+<kbd>P</kbd>（Mac 为 <kbd>⌘</kbd>+<kbd>P</kbd>）打开浏览器打印，目标选「另存为 PDF」，勾选「背景图形」；每页已预设 12mm 上下留白，打印边距保持「默认」即可</span>' +
        '</div>' +
        '<div class="print-bar-actions">' +
          '<button type="button" class="print-bar-btn primary" id="previewPrintBtn">打印 / 另存为 PDF</button>' +
          '<button type="button" class="print-bar-btn" id="previewCloseBtn">关闭</button>' +
        '</div>' +
      '</div>' +
      '<div class="preview-stage"><div class="preview-sheet">' +
        '<article class="' + markup.className + '">' + markup.inner + '</article>' +
      '</div></div>' +
      '</body></html>';
    try {
      win.document.open();
      win.document.write(doc);
      win.document.close();
      const printBtn = win.document.getElementById('previewPrintBtn');
      const closeBtn = win.document.getElementById('previewCloseBtn');
      if (printBtn) printBtn.addEventListener('click', function () { win.print(); });
      if (closeBtn) closeBtn.addEventListener('click', function () { win.close(); });
      win.focus();
    } catch (e) {
      showToast('新窗口预览打开失败，请允许弹出窗口后重试');
    }
  }

  /* ============ 事件 ============ */
  let resizeTarget = null;
  editorBody.addEventListener('mousedown', function (e) {
    resizeTarget = e.target.tagName === 'TEXTAREA' && e.target.dataset.sizeKey ? e.target : null;
  });
  editorBody.addEventListener('touchstart', function (e) {
    resizeTarget = e.target.tagName === 'TEXTAREA' && e.target.dataset.sizeKey ? e.target : null;
  }, { passive: true });
  function finishResize() {
    if (!resizeTarget) return;
    const el = resizeTarget;
    resizeTarget = null;
    if (rememberTextareaHeight(el)) showToast('输入框高度已记住');
  }
  document.addEventListener('mouseup', finishResize);
  document.addEventListener('touchend', finishResize);
  editorBody.addEventListener('blur', function (e) {
    if (e.target.tagName === 'TEXTAREA' && e.target.dataset.sizeKey) rememberTextareaHeight(e.target);
  }, true);

  editorBody.addEventListener('input', function (e) {
    const el = e.target;
    if (el.dataset.moduleTitle) {
      const meta = getMeta(el.dataset.moduleTitle);
      if (!meta) return;
      meta.title = el.value;
      renderTabs();
      renderPreview();
      document.querySelectorAll('[data-module-title]').forEach(function (inp) {
        if (inp.dataset.moduleTitle === el.dataset.moduleTitle && inp !== el) inp.value = el.value;
      });
      markDirty();
      return;
    }
    if (el.dataset.customId) {
      const cm = state.customModules[el.dataset.customId];
      if (!cm) return;
      cm[el.dataset.customField] = el.value;
      renderPreview();
      markDirty();
      return;
    }
    if (el.dataset.entryId) {
      const cm = state.customModules[el.dataset.entryId];
      const entry = cm && (cm.entries || [])[Number(el.dataset.entryIndex)];
      if (!entry) return;
      entry[el.dataset.field] = el.value;
      if (el.dataset.field === 'title') {
        const titleEl = el.closest('.item-card').querySelector('.item-card-title');
        if (titleEl) titleEl.textContent = (Number(el.dataset.entryIndex) + 1) + '. ' + (el.value || '新条目');
      }
      renderPreview();
      markDirty();
      return;
    }
    if (el.dataset.infoId) {
      const f = (state.basics.infoFields || []).find(function (x) { return x.id === el.dataset.infoId; });
      if (!f) return;
      f[el.dataset.infoProp] = el.value;
      renderPreview();
      markDirty();
      return;
    }
    const field = el.dataset.field;
    if (!field) return;
    if (el.dataset.single === 'basics') {
      state.basics[field] = el.value;
    } else if (el.dataset.single === 'summary') {
      state.summary = el.value;
    } else if (el.dataset.list) {
      const item = state[el.dataset.list][Number(el.dataset.index)];
      if (item) item[field] = el.value;
      if (field === LIST_DEFS[el.dataset.list].fields[0].key) {
        const titleEl = el.closest('.item-card').querySelector('.item-card-title');
        if (titleEl) titleEl.textContent = (Number(el.dataset.index) + 1) + '. ' + (el.value || LIST_DEFS[el.dataset.list].title);
      }
    }
    renderPreview();
    markDirty();
  });

  function handleEditorClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action !== 'tab') e.stopPropagation();

    if (action === 'tab') {
      activeTab = btn.dataset.tab;
      renderEditor({ scroll: 'top' });
    } else if (action === 'add-custom') {
      addCustomModule();
    } else if (action === 'open-modules') {
      setPopover('module');
    } else if (action === 'setting') {
      const key = btn.dataset.key;
      const val = btn.dataset.value;
      if (key === 'photoMode' && ['show', 'placeholder', 'hide'].indexOf(val) === -1) return;
      applySetting(key, val, btn.textContent.trim());
    } else if (action === 'module-move') {
      reorderModule(btn.dataset.key, Number(btn.dataset.dir));
    } else if (action === 'module-toggle') {
      toggleModuleVisible(btn.dataset.key);
    } else if (action === 'module-column') {
      toggleModuleColumn(btn.dataset.key);
    } else if (action === 'module-remove') {
      removeModule(btn.dataset.key);
    } else if (action === 'add') {
      const listKey = btn.dataset.list;
      const item = emptyItem(listKey);
      state[listKey].push(item);
      renderEditor({
        scroll: 'anchor',
        anchor: '.add-btn[data-action="add"][data-list="' + listKey + '"]',
        reveal: '.item-card[data-item-id="' + item.id + '"]'
      });
      renderPreview();
      markDirty();
    } else if (action === 'remove') {
      const listKey = btn.dataset.list;
      const idx = Number(btn.dataset.index);
      const list = state[listKey];
      const neighbor = list[idx + 1] || list[idx - 1];
      const anchor = neighbor
        ? '.item-card[data-item-id="' + (neighbor.id != null ? neighbor.id : list.indexOf(neighbor)) + '"]'
        : '.add-btn[data-action="add"][data-list="' + listKey + '"]';
      list.splice(idx, 1);
      renderEditor({ scroll: 'anchor', anchor: anchor });
      renderPreview();
      markDirty();
    } else if (action === 'move') {
      const list = state[btn.dataset.list];
      const idx = Number(btn.dataset.index);
      const next = idx + Number(btn.dataset.dir);
      if (next < 0 || next >= list.length) return;
      const moved = list[idx];
      const tmp = list[idx];
      list[idx] = list[next];
      list[next] = tmp;
      renderEditor({
        scroll: 'keep',
        reveal: '.item-card[data-item-id="' + (moved.id != null ? moved.id : next) + '"]'
      });
      renderPreview();
      markDirty();
    } else if (action === 'custom-style') {
      const cm = state.customModules[btn.dataset.id];
      if (!cm) return;
      cm.style = btn.dataset.style;
      renderEditor({ scroll: 'keep' });
      renderPreview();
      markDirty();
    } else if (action === 'custom-title-preset') {
      const cm = state.customModules[btn.dataset.id];
      if (!cm) return;
      cm.title = btn.dataset.title;
      renderTabs();
      renderPreview();
      renderModulePanel();
      refreshEditorForModule();
      markDirty();
      showToast('模块标题已设为：' + cm.title);
    } else if (action === 'entry-add') {
      const cm = state.customModules[btn.dataset.id];
      if (!cm) return;
      if (!Array.isArray(cm.entries)) cm.entries = [];
      const entry = { id: uid(), title: '', subtitle: '', date: '', description: '' };
      cm.entries.push(entry);
      renderEditor({
        scroll: 'anchor',
        anchor: '.add-btn[data-action="entry-add"][data-id="' + btn.dataset.id + '"]',
        reveal: '.item-card[data-entry-card-id="' + entry.id + '"]'
      });
      renderPreview();
      markDirty();
    } else if (action === 'entry-remove') {
      const cm = state.customModules[btn.dataset.id];
      if (!cm || !cm.entries) return;
      const entries = cm.entries;
      const idx = Number(btn.dataset.index);
      const neighbor = entries[idx + 1] || entries[idx - 1];
      const anchor = neighbor
        ? '.item-card[data-entry-card-id="' + (neighbor.id != null ? neighbor.id : entries.indexOf(neighbor)) + '"]'
        : '.add-btn[data-action="entry-add"][data-id="' + btn.dataset.id + '"]';
      entries.splice(idx, 1);
      renderEditor({ scroll: 'anchor', anchor: anchor });
      renderPreview();
      markDirty();
    } else if (action === 'entry-move') {
      const cm = state.customModules[btn.dataset.id];
      const idx = Number(btn.dataset.index);
      const next = idx + Number(btn.dataset.dir);
      if (!cm || !cm.entries || next < 0 || next >= cm.entries.length) return;
      const moved = cm.entries[idx];
      const tmp = cm.entries[idx];
      cm.entries[idx] = cm.entries[next];
      cm.entries[next] = tmp;
      renderEditor({
        scroll: 'keep',
        reveal: '.item-card[data-entry-card-id="' + (moved.id != null ? moved.id : next) + '"]'
      });
      renderPreview();
      markDirty();
    } else if (action === 'photo-upload') {
      $('photoFile').click();
    } else if (action === 'photo-clear') {
      state.basics.photo = '';
      renderEditor({ scroll: 'keep' });
      renderPreview();
      markDirty();
    } else if (action === 'info-add' || action === 'info-preset') {
      const fields = state.basics.infoFields || (state.basics.infoFields = []);
      const field = { id: uid(), label: action === 'info-preset' ? btn.dataset.label : '', value: '' };
      fields.push(field);
      renderEditor({
        scroll: 'anchor',
        anchor: '.add-btn[data-action="info-add"]',
        reveal: '.info-row[data-info-row-id="' + field.id + '"]'
      });
      renderPreview();
      markDirty();
      if (action === 'info-preset') {
        const first = editorBody.querySelector('.info-row[data-info-row-id="' + field.id + '"] .info-value-input');
        if (first) first.focus();
      }
    } else if (action === 'info-remove') {
      const fields = state.basics.infoFields || [];
      const idx = fields.findIndex(function (f) { return f.id === btn.dataset.id; });
      if (idx < 0) return;
      const neighbor = fields[idx + 1] || fields[idx - 1];
      const anchor = neighbor
        ? '.info-row[data-info-row-id="' + neighbor.id + '"]'
        : '.add-btn[data-action="info-add"]';
      fields.splice(idx, 1);
      renderEditor({ scroll: 'anchor', anchor: anchor });
      renderPreview();
      markDirty();
    } else if (action === 'info-move') {
      const fields = state.basics.infoFields || [];
      const idx = fields.findIndex(function (f) { return f.id === btn.dataset.id; });
      const next = idx + Number(btn.dataset.dir);
      if (idx < 0 || next < 0 || next >= fields.length) return;
      const tmp = fields[idx];
      fields[idx] = fields[next];
      fields[next] = tmp;
      renderEditor({
        scroll: 'keep',
        reveal: '.info-row[data-info-row-id="' + fields[next].id + '"]'
      });
      renderPreview();
      markDirty();
    }
  }
  editorBody.addEventListener('click', handleEditorClick);
  editorTabs.addEventListener('click', handleEditorClick);

  let tabDragKey = null;
  editorTabs.addEventListener('dragstart', function (e) {
    const tab = e.target.closest('.editor-tab[data-drag-key]');
    if (!tab) return;
    tabDragKey = tab.dataset.dragKey;
    tab.classList.add('dragging');
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  });
  editorTabs.addEventListener('dragover', function (e) {
    if (!tabDragKey) return;
    e.preventDefault();
    const tab = e.target.closest('.editor-tab[data-drag-key]');
    editorTabs.querySelectorAll('.editor-tab').forEach(function (t) {
      t.classList.toggle('drag-over', t === tab && t.dataset.dragKey !== tabDragKey);
    });
  });
  editorTabs.addEventListener('drop', function (e) {
    if (!tabDragKey) return;
    e.preventDefault();
    const tab = e.target.closest('.editor-tab[data-drag-key]');
    if (tab && tab.dataset.dragKey !== tabDragKey) moveModuleBefore(tabDragKey, tab.dataset.dragKey);
    tabDragKey = null;
  });
  editorTabs.addEventListener('dragend', function () {
    tabDragKey = null;
    editorTabs.querySelectorAll('.editor-tab').forEach(function (t) {
      t.classList.remove('dragging', 'drag-over');
    });
  });

  const modulePanel = $('modulePanel');
  const modulePanelBody = $('modulePanelBody');
  const stylePanel = $('stylePanel');
  const styleBtn = $('styleBtn');
  const stylePanelBody = $('stylePanelBody');
  const samplePanel = $('samplePanel');
  const samplePanelBody = $('samplePanelBody');
  const sampleBtn = $('sampleBtn');
  const importPanel = $('importPanel');
  const importBtn = $('importBtn');

  function renderSamplePanel() {
    samplePanelBody.innerHTML =
      '<div class="sample-list">' + SAMPLE_PRESETS.map(function (p) {
        return '<button class="sample-card' + (currentSampleId === p.id ? ' active' : '') + '" data-action="load-sample" data-sample="' + p.id + '">' +
          '<span class="sample-card-name">' + esc(p.name) + (currentSampleId === p.id ? '<span class="sample-current">当前</span>' : '') + '</span>' +
          '<span class="sample-card-desc">' + esc(p.desc) + '</span>' +
        '</button>';
      }).join('') + '</div>' +
      '<p class="popover-tip" style="margin:10px 0 0">载入示例会替换当前简历内容，样式设置保持不变；也可随时点左下角「清空内容」从零开始。</p>';
  }

  function setPopover(name) {
    const mod = name === 'module';
    const sty = name === 'style';
    const smp = name === 'sample';
    const imp = name === 'import';
    modulePanel.hidden = !mod;
    stylePanel.hidden = !sty;
    samplePanel.hidden = !smp;
    importPanel.hidden = !imp;
    styleBtn.classList.toggle('active', sty);
    sampleBtn.classList.toggle('active', smp);
    importBtn.classList.toggle('active', imp);
    renderTabs();
    if (mod) renderModulePanel();
    if (sty) renderStylePanel();
    if (smp) renderSamplePanel();
    if (imp) $('importUrl').focus();
  }

  function applySetting(key, val, label) {
    state.settings[key] = val;
    applyTheme();
    renderStylePanel();
    renderPreview();
    if (key === 'template') {
      renderModulePanel();
      refreshEditorForModule();
    }
    if (key === 'photoMode') {
      state.settings.showPhoto = val !== 'hide';
      refreshEditorForModule();
    }
    markDirty();
    showToast('已设为：' + label);
  }

  $('saveBtn').addEventListener('click', saveNow);
  styleBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    setPopover(stylePanel.hidden ? 'style' : null);
  });
  sampleBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    setPopover(samplePanel.hidden ? 'sample' : null);
  });
  importBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    setPopover(importPanel.hidden ? 'import' : null);
  });
  $('moduleCloseBtn').addEventListener('click', function () { setPopover(null); });
  $('styleCloseBtn').addEventListener('click', function () { setPopover(null); });
  $('sampleCloseBtn').addEventListener('click', function () { setPopover(null); });
  $('importCloseBtn').addEventListener('click', function () { setPopover(null); });
  modulePanel.addEventListener('click', function (e) { e.stopPropagation(); });
  stylePanel.addEventListener('click', function (e) { e.stopPropagation(); });
  samplePanel.addEventListener('click', function (e) { e.stopPropagation(); });
  importPanel.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', function () { setPopover(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setPopover(null);
  });

  modulePanelBody.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const key = btn.dataset.key;
    const meta = key ? getMeta(key) : null;
    if (action === 'module-move') {
      reorderModule(key, Number(btn.dataset.dir));
    } else if (action === 'module-toggle' && meta) {
      toggleModuleVisible(key);
    } else if (action === 'module-column' && meta) {
      toggleModuleColumn(key);
    } else if (action === 'module-add') {
      addCustomModule();
    } else if (action === 'module-default-order') {
      resetModuleOrder();
    } else if (action === 'module-remove') {
      removeModule(key);
    }
  });

  modulePanelBody.addEventListener('input', function (e) {
    const key = e.target.dataset.moduleTitle;
    if (!key) return;
    const meta = getMeta(key);
    if (!meta) return;
    meta.title = e.target.value;
    renderTabs();
    renderPreview();
    if (activeTab === key) {
      const barInput = editorBody.querySelector('.module-bar-title');
      if (barInput) barInput.value = e.target.value;
    }
    markDirty();
  });

  let dragKey = null;
  modulePanelBody.addEventListener('dragstart', function (e) {
    const row = e.target.closest('.module-row');
    if (!row) return;
    dragKey = row.dataset.dragKey;
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  });
  modulePanelBody.addEventListener('dragover', function (e) {
    if (!dragKey) return;
    e.preventDefault();
    const row = e.target.closest('.module-row');
    modulePanelBody.querySelectorAll('.module-row').forEach(function (r) {
      r.classList.toggle('drag-over', r === row && r.dataset.dragKey !== dragKey);
    });
  });
  modulePanelBody.addEventListener('drop', function (e) {
    if (!dragKey) return;
    e.preventDefault();
    const row = e.target.closest('.module-row');
    if (row && row.dataset.dragKey !== dragKey) moveModuleBefore(dragKey, row.dataset.dragKey);
    dragKey = null;
  });
  modulePanelBody.addEventListener('dragend', function () {
    dragKey = null;
    modulePanelBody.querySelectorAll('.module-row').forEach(function (r) { r.classList.remove('drag-over'); });
  });

  stylePanelBody.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action="setting"]');
    if (!btn) return;
    const key = btn.dataset.key;
    let val = btn.dataset.value;
    let label = btn.textContent.trim();
    if (key === 'photoMode' && ['show', 'placeholder', 'hide'].indexOf(val) === -1) return;
    if (key === 'color') {
      val = (val || '').toLowerCase();
      label = '主题色 ' + val;
    }
    if (state.settings[key] === val) return;
    applySetting(key, val, label);
  });
  stylePanelBody.addEventListener('input', function (e) {
    if (e.target.id !== 'customColorInput') return;
    const val = e.target.value.toLowerCase();
    if (state.settings.color === val) return;
    state.settings.color = val;
    applyTheme();
    renderPreview();
    markDirty();
    showToast('已设为：自定义主题色 ' + val);
  });

  samplePanelBody.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action="load-sample"]');
    if (!btn) return;
    const preset = SAMPLE_PRESETS.find(function (p) { return p.id === btn.dataset.sample; });
    if (!preset) return;
    if (currentSampleId !== preset.id && !confirm('载入「' + preset.name + '」会替换当前简历内容，确定继续吗？')) return;
    const settings = Object.assign({}, state.settings);
    state = preset.build();
    state.settings = settings;
    syncMeta(state);
    updateHashBadge();
    currentSampleId = preset.id;
    activeTab = 'basics';
    applyTheme();
    renderEditor();
    renderPreview();
    renderModulePanel();
    renderSamplePanel();
    markDirty();
    setPopover(null);
    showToast('已载入：' + preset.name);
  });

  $('toggleEditorBtn').addEventListener('click', function () {
    $('app').classList.toggle('editor-collapsed');
  });
  $('zoomInBtn').addEventListener('click', function () { setZoom(zoom + 0.05); });
  $('zoomOutBtn').addEventListener('click', function () { setZoom(zoom - 0.05); });
  $('fitBtn').addEventListener('click', fitWidth);
  $('printBtn').addEventListener('click', openPrintPreview);

  $('exportBtn').addEventListener('click', function () {
    syncMeta(state);
    updateHashBadge();
    const payload = Object.assign({}, state, { ui: { heights: uiPrefs.heights } });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '简历-' + (state.basics.name || '未命名') + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('简历数据已导出');
  });

  $('importLocalBtn').addEventListener('click', function () {
    $('importFile').click();
  });

  const GH_MIRROR_HOSTS = [
    'gh-proxy.com', 'gh-proxy.org', 'ghgo.de5.net', 'ghfast.top',
    'ghproxy.net', 'www.gh-proxy.cn', 'fastgit.cc'
  ];

  function parseGitHubUrl(input) {
    let url = String(input || '').trim().replace(/#.*$/, '');
    const prefixMatch = url.match(/^https?:\/\/([^/]+)\//i);
    if (prefixMatch && GH_MIRROR_HOSTS.indexOf(prefixMatch[1].toLowerCase()) !== -1) {
      let rest = url.slice(prefixMatch[0].length);
      if (prefixMatch[1].toLowerCase() === 'www.gh-proxy.cn' && /^github\//i.test(rest)) {
        rest = rest.slice(7);
      }
      url = /^https?:\/\//i.test(rest) ? rest : 'https://' + rest;
    }
    const qIdx = url.indexOf('?');
    const query = qIdx >= 0 ? url.slice(qIdx) : '';
    const clean = qIdx >= 0 ? url.slice(0, qIdx) : url;
    let m = clean.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/([^/]+)\/(.+)$/i);
    if (m) {
      const raw = 'https://raw.githubusercontent.com/' + m[1] + '/' + m[2] + '/' + m[3] + '/' + m[4] + query;
      return { raw: raw, owner: m[1], repo: m[2], ref: m[3], path: m[4] };
    }
    m = clean.match(/^https?:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/i);
    if (m) {
      return { raw: clean + query, owner: m[1], repo: m[2], ref: m[3], path: m[4] };
    }
    if (/^https?:\/\/gist\.githubusercontent\.com\//i.test(clean)) {
      return { raw: url, owner: '', repo: '', ref: '', path: '' };
    }
    return null;
  }

  const MIRROR_LABELS = {
    direct: '直连', 'gh-proxy.com': 'gh-proxy.com', 'ghgo.de5.net': 'ghgo.de5.net',
    'ghfast.top': 'ghfast.top', 'ghproxy.net': 'ghproxy.net', jsdelivr: 'jsDelivr', fastly: 'Fastly CDN'
  };
  const MIRROR_ORDER = ['direct', 'gh-proxy.com', 'ghgo.de5.net', 'ghfast.top', 'ghproxy.net', 'jsdelivr', 'fastly'];
  let selectedMirror = 'gh-proxy.com';
  $('importMirrors').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-mirror]');
    if (!btn) return;
    selectedMirror = btn.dataset.mirror;
    Array.prototype.forEach.call($('importMirrors').querySelectorAll('.import-mirror-btn'), function (b) {
      b.classList.toggle('active', b === btn);
    });
  });

  function resolveImportUrl(input, mirror) {
    const lines = String(input || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    const rawInput = lines[0] || '';
    if (!/^https?:\/\//i.test(rawInput)) return { error: '请输入以 http:// 或 https:// 开头的 JSON 链接' };
    const info = parseGitHubUrl(rawInput);
    if (mirror === 'direct') return { url: info ? info.raw : rawInput };
    if (!info) return { error: '所选镜像仅支持 GitHub 链接' };
    if (mirror === 'jsdelivr' || mirror === 'fastly') {
      if (!info.owner || !/^[\w.-]+$/.test(info.ref)) {
        return { error: '当前 GitHub 链接无法使用 CDN 镜像' };
      }
      const host = mirror === 'jsdelivr' ? 'cdn.jsdelivr.net' : 'fastly.jsdelivr.net';
      return { url: 'https://' + host + '/gh/' + info.owner + '/' + info.repo + '@' + info.ref + '/' + info.path };
    }
    if (mirror === 'ghproxy.net') {
      return { url: 'https://ghproxy.net/' + info.raw.replace(/^https?:\/\//, '') };
    }
    return { url: 'https://' + mirror + '/' + info.raw };
  }

  function fetchWithTimeout(url, ms) {
    if (typeof AbortController === 'undefined') return fetch(url, { cache: 'no-store' });
    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, ms);
    return fetch(url, { cache: 'no-store', signal: ctrl.signal }).then(
      function (res) { clearTimeout(timer); return res; },
      function (err) { clearTimeout(timer); throw err; }
    );
  }

  const LOCAL_PROXY = 'http://127.0.0.1:8765/api/fetch?url=';
  function loadRemoteText(url, ms) {
    return fetchWithTimeout(LOCAL_PROXY + encodeURIComponent(url), ms + 5000).then(function (res) {
      if (!res.ok) throw new Error('本地转发 HTTP ' + res.status);
      return res.text();
    }).then(function (text) {
      let data;
      try { data = JSON.parse(text); } catch (e) { throw new Error('本地转发返回异常'); }
      if (!data || typeof data !== 'object') throw new Error('本地转发返回异常');
      if (data.ok) return data.text;
      const err = new Error(data.error || '读取失败');
      err.viaProxy = true;
      throw err;
    }).catch(function (err) {
      if (err && err.viaProxy) throw err;
      return fetchWithTimeout(url, ms).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      });
    });
  }

  function importFromUrl() {
    const input = $('importUrl');
    const btn = $('importUrlBtn');
    clearImportError();
    const lines = String(input.value || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    const rawInput = lines[0] || '';
    if (!/^https?:\/\//i.test(rawInput)) {
      showToast('请输入以 http:// 或 https:// 开头的 JSON 链接');
      input.focus();
      return;
    }
    const info = parseGitHubUrl(rawInput);
    const order = info
      ? [selectedMirror].concat(MIRROR_ORDER.filter(function (m) { return m !== selectedMirror; }))
      : ['direct'];
    btn.disabled = true;
    btn.textContent = '读取中…';
    let idx = 0;
    let notFoundCount = 0;
    const errors = [];
    function step() {
      if (idx >= order.length) {
        const allNetwork = errors.length > 0 && errors.every(function (s) { return /Failed to fetch|网络或跨域失败/.test(s); });
        const detail = '链接：' + rawInput + '\n' + errors.join('\n') +
          (allNetwork ? '\n提示：请确认本地转发服务已启动（node server.cjs），或改用「选择本地 JSON 文件」导入。' : '') +
          (notFoundCount >= 2 ? '\n提示：多个渠道均返回不存在或拒绝访问，链接可能已失效或 token 已过期。' : '');
        showImportError(detail);
        showToast(notFoundCount >= 2 ? '链接不可访问，详情见下方（可复制）' : '链接读取失败，详情见下方（可复制）');
        btn.disabled = false;
        btn.textContent = '从链接导入';
        return;
      }
      const mirror = order[idx++];
      const resolved = resolveImportUrl(rawInput, mirror);
      if (resolved.error) {
        errors.push(MIRROR_LABELS[mirror] + '：' + resolved.error);
        step();
        return;
      }
      btn.textContent = '读取中… ' + MIRROR_LABELS[mirror];
      loadRemoteText(resolved.url, 6000).then(function (text) {
        const status = applyImportedText(text, true);
        btn.disabled = false;
        btn.textContent = '从链接导入';
        if (status === 'ok') {
          clearImportError();
          input.value = '';
          setPopover(null);
          showToast('简历数据已导入 · ' + state.meta.hash +
            (mirror === selectedMirror ? '' : '（' + MIRROR_LABELS[mirror] + '）'));
        } else if (status === 'duplicate' || status === 'canceled') {
          clearImportError();
          return;
        } else {
          errors.push(MIRROR_LABELS[mirror] + '：返回内容无效' + (lastImportError ? '（' + lastImportError + '）' : ''));
          step();
        }
      }).catch(function (err) {
        const msg = err && err.name === 'AbortError' ? '超时'
          : (err && err.message && /^HTTP /.test(err.message) ? err.message : (err && err.message) || '网络或跨域失败');
        errors.push(MIRROR_LABELS[mirror] + '：' + msg);
        if (/^HTTP (401|403|404)/.test(msg)) {
          notFoundCount++;
          if (notFoundCount >= 2) {
            showImportError('链接：' + rawInput + '\n' + errors.join('\n') +
              '\n提示：多个渠道均返回不存在或拒绝访问，链接可能已失效或 token 已过期。');
            showToast('链接不可访问，详情见下方（可复制）');
            btn.disabled = false;
            btn.textContent = '从链接导入';
            return;
          }
        }
        step();
      });
    }
    step();
  }

  $('importUrlBtn').addEventListener('click', importFromUrl);
  $('importUrl').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      importFromUrl();
    }
  });

  $('photoFile').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('图片请小于 2MB');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      compressImage(reader.result, function (dataUrl) {
        state.basics.photo = dataUrl;
        renderEditor({ scroll: 'keep' });
        renderPreview();
        markDirty();
        showToast('头像已更新');
      });
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  });

  function applyImportedText(text, quiet) {
    lastImportError = '';
    try {
      const clean = String(text || '').replace(/^\uFEFF/, '').trim();
      if (!clean) throw new Error('返回内容为空');
      const parsed = JSON.parse(clean);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('不是 JSON 对象');
      const incoming = normalizeData(parsed);
      syncMeta(incoming);

      // 内容哈希一致说明是重复导入
      if (incoming.meta.hash === computeContentHash(state)) {
        showToast('内容与当前简历完全一致，已跳过重复导入');
        return 'duplicate';
      }

      // 文件记录的哈希与实际内容不符，说明文件被修改或损坏
      const expected = parsed.meta && parsed.meta.hash;
      if (typeof expected === 'string' && /^[0-9a-f]{8}$/i.test(expected) && expected !== incoming.meta.hash) {
        if (!confirm('导入文件的内容哈希不匹配，可能已被修改或损坏，仍要导入吗？')) return 'canceled';
      }

      state = incoming;
      updateHashBadge();
      if (parsed.ui && parsed.ui.heights && typeof parsed.ui.heights === 'object') {
        uiPrefs.heights = Object.assign({}, parsed.ui.heights);
        saveUiPrefs();
        applyTextareaHeights();
      }
      currentSampleId = '';
      applyTheme();
      renderEditor();
      renderPreview();
      renderModulePanel();
      markDirty();
      if (!quiet) showToast('简历数据已导入 · ' + incoming.meta.hash);
      return 'ok';
    } catch (err) {
      lastImportError = err && err.message ? err.message : 'JSON 解析失败';
      if (!quiet) showToast('导入失败：请选择本工具导出的 JSON 简历文件或有效 JSON 链接');
      return 'invalid';
    }
  }

  $('importFile').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      e.target.value = '';
      if (applyImportedText(reader.result) === 'ok') setPopover(null);
    };
    reader.onerror = function () {
      showToast('导入失败：文件读取出错');
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  });

  function compressImage(src, done) {
    const img = new Image();
    img.onload = function () {
      const maxW = 320, maxH = 420;
      const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = function () { showToast('图片读取失败'); };
    img.src = src;
  }

  $('clearBtn').addEventListener('click', function () {
    if (!confirm('确定清空全部简历内容吗？样式设置会保留。')) return;
    state = blankData(state.settings);
    syncMeta(state);
    updateHashBadge();
    currentSampleId = '';
    renderEditor();
    renderPreview();
    renderModulePanel();
    markDirty();
    showToast('内容已清空');
  });

  if (hasSavedData) {
    saveState.textContent = '已加载本地保存';
    saveState.classList.add('saved');
  }
  updateHashBadge();
  applyTheme();
  renderEditor();
  renderPreview();
  setZoom(zoom);
  if (loadWarning) showToast(loadWarning);
})();
