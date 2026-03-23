/**
 * DIP分组规则库
 * 用于DIP预推断的规则参考
 */
export interface dipGroup {
    code: string;
    name: string;
    category: string;
    description: string;
    includedDiagnoses: string[];
    excludedDiagnoses: string[];
    drgWeight: number;
    averageCost: number;
    maxCost?: number;
}
export declare const DIPGroups: dipGroup[];
/**
 * 诊断代码到DIP分组的映射
 */
export declare const diagnosisToDIPMap: Record<string, string[]>;
/**
 * 手术代码到DIP分组的映射
 */
export declare const procedureToDIPMap: Record<string, string[]>;
//# sourceMappingURL=dip-rules.d.ts.map