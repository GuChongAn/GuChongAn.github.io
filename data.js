// 中英文共用联系方式。填入简历路径、动态、论文等数据后，对应栏目会自动显示。
const profile = {
  name: "Shuhao Hu", chinese: "胡殊豪", role: "Ph.D. Student",
  university: "Institute of Information Engineering, Chinese Academy of Sciences",
  photo: "assets/patrick-smile.svg", email: "hushuhao@iie.ac.cn",
  scholar: "https://scholar.google.com/citations?user=Gvb-Q84AAAAJ&hl=zh-CN",
  github: "https://github.com/GuChongAn",
  cv: "",
  interests: ["KGQA", "AI Agent", "LLM Interpretability"],
  bio: [
    "I’m a Ph.D. student at the Institute of Information Engineering, Chinese Academy of Sciences. My advisors are <a href='https://people.ucas.ac.cn/~xiangji'>Ji Xiang</a> and <a href='https://people.ucas.ac.cn/~0076113'>Xin Wang</a>.",
    "My earlier research focused on low-level vision, particularly image dehazing and underwater image enhancement. I now study question answering over knowledge graphs, AI agents, and the interpretability of large language models."
  ],
  news: [
    ["Dec 2026", "Our paper <a href='#benchscope'>BenchScope</a> was accepted to <b>ICLR 2027</b>."],
    ["May 2026", "Our paper <a href='#scope-scion'>SCOPE and SCION</a> was accepted to <b>ICML 2026</b>."]
  ],
  experience: [
    ["2026 – Present", "Ph.D. Student", "Institute of Information Engineering, Chinese Academy of Sciences"],
    ["2024 – 2026", "Master’s Student", "Institute of Information Engineering, Chinese Academy of Sciences"],
    ["2019 – 2023", "Undergraduate Student", "Southwestern University of Finance and Economics"]
  ],
  projects: [], awards: []
};

const profileZh = {
  experience: [
    ["2026 年至今", "博士研究生", "中国科学院信息工程研究所"],
    ["2024 – 2026 年", "硕士研究生", "中国科学院信息工程研究所"],
    ["2019 – 2023 年", "本科生", "西南财经大学"]
  ],
  news: [
    ["2026 年 12 月", "我们的论文 <a href='#benchscope'>BenchScope</a> 被 <b>ICLR 2027</b> 接收。"],
    ["2026 年 5 月", "我们的论文 <a href='#scope-scion'>SCOPE and SCION</a> 被 <b>ICML 2026</b> 接收。"]
  ],
  interests: ["KGQA", "AI Agent", "大模型可解释性"],
  role: "博士研究生", university: "中国科学院信息工程研究所",
  bio: [
    "我是胡殊豪，目前在中国科学院信息工程研究所攻读博士学位，师从<a href='https://people.ucas.ac.cn/~xiangji'>向继</a>和<a href='https://people.ucas.ac.cn/~0076113'>王鑫</a>两位老师。",
    "此前，我主要研究低层视觉中的图像去雾和水下图像增强。现在，我的研究方向包括知识图谱问答、AI 智能体和大语言模型的可解释性。"
  ]
};

// 按年份倒序排列。会议填写 booktitle，期刊填写 volume。可选 image、pdf、code 和 abstract。
const papers = [
  {
    id:"benchscope", year:2027, selected:true, venue:"ICLR", ccf:"A",
    project:"benchscope/index.html",
    code:"https://github.com/GuChongAn/benchscope",
    title:"What Do Benchmarks Measure? Discovering Benchmark Demands and Grounding System Capabilities",
    authors:["Shuhao Hu","Xin Wang","Miaobo Hu","Liang Shuai","Rui Chen","Yuanye He","Xiaobo Guo","Cong Xue","Ji Xiang"],
    booktitle:"International Conference on Learning Representations",
    note:"Accepted", noteZh:"已录用",
    paper:"https://openreview.net/forum?id=FmyTFgVrdA"
  },
  {
    id:"scope-scion", year:2026, selected:true, venue:"ICML", ccf:"A",
    title:"SCOPE and SCION: A Benchmark and an Auditable Reference Pipeline for Schema Induction and Fusion from Text",
    authors:["Miaobo Hu","Xiaobo Guo","Shuhao Hu","Bokun Wang","Rui Chen","Xin Wang","Jun Xiao","Daren Zha"],
    booktitle:"Proceedings of the 43rd International Conference on Machine Learning",
    series:"Proceedings of Machine Learning Research", volume:306, pages:"45063–45091",
    paper:"https://proceedings.mlr.press/v306/hu26t.html",
    code:"https://github.com/wandugu/paper_scion"
  },
  {
    id:"m3gqa", year:2026, selected:true, venue:"ICASSP",
    title:"M3GQA: A Multimodal Multi-Hop and Knowledge Graph-Based Framework for Question Answering",
    authors:["Shuhao Hu","Xin Wang","Ji Xiang","Xiaobo Guo","Lei Wang","Miaobo Hu"],
    booktitle:"2026 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)",
    pages:"12267–12271", doi:"10.1109/ICASSP55912.2026.11461571",
    url:"https://ieeexplore.ieee.org/document/11461571",
    code:"https://github.com/GuChongAn/M3GQA", ccf:"B"
  },
  {
    id:"comus-kg", year:2025, selected:true, venue:"CSCWD",
    ccf:"C",
    title:"CoMuS-KG: A Collaborative Framework of Multimodal Unstructured Data and Knowledge Graph",
    authors:["Shuhao Hu","Xin Wang","Ji Xiang","Xiaobo Guo","Lei Wang","Jiahui Shen"],
    booktitle:"2025 28th International Conference on Computer Supported Cooperative Work in Design (CSCWD)",
    pages:"2005–2010", doi:"10.1109/CSCWD64889.2025.11033342",
    url:"https://ieeexplore.ieee.org/abstract/document/11033342/",
    code:"https://github.com/GuChongAn/CoMuS-KG"
  },
  {
    id:"wavelet", year:2024, selected:true, venue:"Expert Systems with Applications",
    ccf:"C", jcr:"Q1",
    title:"A multi-level wavelet-based underwater image enhancement network with color compensation prior",
    authors:["Yibin Wang","Shuhao Hu","Shibai Yin","Zhen Deng","Yee-Hong Yang"],
    volume:242, pages:"122710", doi:"10.1016/j.eswa.2023.122710"
  },
  {
    id:"adams", year:2023, selected:true, venue:"Neural Networks",
    ccf:"B", jcr:"Q1",
    title:"Adams-based hierarchical features fusion network for image dehazing",
    authors:["Shibai Yin","Shuhao Hu","Yibin Wang","Weixing Wang","Yee-Hong Yang"],
    volume:163, pages:"379–394", doi:"10.1016/j.neunet.2023.03.021"
  },
  {
    id:"degradation", year:2022, selected:true, venue:"Knowledge-Based Systems",
    ccf:"C", jcr:"Q1",
    title:"Degradation-aware and color-corrected network for underwater image enhancement",
    authors:["Shibai Yin","Shuhao Hu","Yibin Wang","Weixing Wang","Chunxiao Li","Yee-Hong Yang"],
    volume:258, pages:"109997", doi:"10.1016/j.knosys.2022.109997"
  }
];
