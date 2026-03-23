"use strict";
/**
 * DIP分组规则库
 * 用于DIP预推断的规则参考
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.procedureToDIPMap = exports.diagnosisToDIPMap = exports.DIPGroups = void 0;
exports.DIPGroups = [
    {
        code: "BK10",
        name: "呼吸系统感染",
        category: "内科",
        description: "各类呼吸系统感染性疾病，包括肺炎、支气管炎等",
        includedDiagnoses: ["J18.0", "J18.1", "J20.9", "J21.9", "J06.9"],
        excludedDiagnoses: ["J81.0", "J96.0", "B35.0"],
        drgWeight: 0.85,
        averageCost: 8500,
        maxCost: 12000
    },
    {
        code: "BR10",
        name: "肺炎",
        category: "内科",
        description: "各种类型肺炎，包括社区获得性肺炎和医院获得性肺炎",
        includedDiagnoses: ["J13", "J14", "J15.0", "J15.1", "J15.7", "J15.8", "J15.9", "J16.0"],
        excludedDiagnoses: ["J81.0", "J96.0", "I21.9"],
        drgWeight: 1.25,
        averageCost: 12000,
        maxCost: 18000
    },
    {
        code: "BA10",
        name: "消化道溃疡伴出血",
        category: "外科",
        description: "胃十二指肠溃疡伴出血，包括急诊内镜下止血",
        includedDiagnoses: ["K25.0", "K25.1", "K25.2", "K25.3", "K25.4", "K26.0", "K26.1", "K26.2", "K26.3", "K26.4"],
        excludedDiagnoses: ["I21.9", "J81.0"],
        drgWeight: 1.5,
        averageCost: 18000,
        maxCost: 25000
    },
    {
        code: "BB10",
        name: "脑梗死",
        category: "神经内科",
        description: "急性脑梗死，包括溶栓和取栓治疗",
        includedDiagnoses: ["I63.0", "I63.1", "I63.2", "I63.3", "I63.4", "I63.5", "I63.6", "I63.8", "I63.9"],
        excludedDiagnoses: ["I61.0", "I61.1", "I61.9", "I60.0"],
        drgWeight: 1.8,
        averageCost: 22000,
        maxCost: 35000
    },
    {
        code: "BC10",
        name: "冠状动脉粥样硬化性心脏病",
        category: "心血管内科",
        description: "冠心病，包括稳定型心绞痛、不稳定型心绞痛",
        includedDiagnoses: ["I20.0", "I20.1", "I21.0", "I21.1", "I21.2", "I21.3", "I21.4", "I22.0", "I22.1", "I22.8"],
        excludedDiagnoses: ["I46.0", "I46.1", "I46.9"],
        drgWeight: 1.65,
        averageCost: 20000,
        maxCost: 30000
    }
];
/**
 * 诊断代码到DIP分组的映射
 */
exports.diagnosisToDIPMap = {
    "J18": ["BK10", "BR10"],
    "J20": ["BK10"],
    "J21": ["BK10"],
    "J06": ["BK10"],
    "K25": ["BA10"],
    "K26": ["BA10"],
    "I63": ["BB10"],
    "I61": ["BK20"],
    "I60": ["BK20"],
    "I20": ["BC10"],
    "I21": ["BC10"],
    "I22": ["BC10"]
};
/**
 * 手术代码到DIP分组的映射
 */
exports.procedureToDIPMap = {
    "00": ["BA10", "BM10"],
    "38": ["BB10"],
    "39": ["BC10"],
    "77": ["BG10"],
    "99": ["BH10"]
};
//# sourceMappingURL=dip-rules.js.map