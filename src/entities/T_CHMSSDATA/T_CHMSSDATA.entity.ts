import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('T_CHMSSDATA')
export class T_CHMSSDATA {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  pkID: string; // 主鍵

  @Column({ type: 'int', nullable: true })
  ID: number;

  @Column({ type: 'uniqueidentifier', nullable: true })
  FormHeadID: string;

  @Column({ type: 'nvarchar', length: 400, nullable: true })
  Address: string;

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  Phone1: string;

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  Phone2: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Col1: string;

  @Column({ type: 'nvarchar', length: 16, nullable: true })
  Col2: string;

  @Column({ type: 'int', nullable: true })
  Col3: number;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Col4: string;

  @Column({ type: 'nvarchar', length: 16, nullable: true })
  Col5: string;

  @Column({ type: 'nvarchar', length: 4, nullable: true })
  Col6: string;

  @Column({ type: 'nvarchar', length: 4, nullable: true })
  Col7: string;

  @Column({ type: 'nvarchar', length: 8, nullable: true })
  Col8: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  Col9: string;

  @Column({ type: 'nvarchar', length: 6, nullable: true })
  Col10: string;

  @Column({ type: 'nvarchar', length: 8, nullable: true })
  Col11: string;

  @Column({ type: 'nvarchar', length: 6, nullable: true })
  Col12: string;

  @Column({ type: 'nvarchar', length: 8, nullable: true })
  Col13: string;

  @Column({ type: 'nvarchar', length: 6, nullable: true })
  Col14: string;

  @Column({ type: 'int', nullable: true })
  Col15: number;

  @Column({ type: 'int', nullable: true })
  Col16: number;

  @Column({ type: 'int', nullable: true })
  Col17: number;

  @Column({ type: 'int', nullable: true })
  Col18: number;

  @Column({ type: 'int', nullable: true })
  Col19: number;

  @Column({ type: 'int', nullable: true })
  Col20: number;

  @Column({ type: 'int', nullable: true })
  Col21: number;

  @Column({ type: 'int', nullable: true })
  Col22: number;

  @Column({ type: 'int', nullable: true })
  Col23: number;

  @Column({ type: 'int', nullable: true })
  Col24: number;

  @Column({ type: 'int', nullable: true })
  Col25: number;

  @Column({ type: 'int', nullable: true })
  Col26: number;

  @Column({ type: 'int', nullable: true })
  Col27: number;

  @Column({ type: 'int', nullable: true })
  Col28: number;

  @Column({ type: 'int', nullable: true })
  Col29: number;

  @Column({ type: 'int', nullable: true })
  Col30: number;

  @Column({ type: 'int', nullable: true })
  Col31: number;

  @Column({ type: 'int', nullable: true })
  Col32: number;

  @Column({ type: 'int', nullable: true })
  Col33: number;

  @Column({ type: 'int', nullable: true })
  Col34: number;

  @Column({ type: 'int', nullable: true })
  Col35: number;

  @Column({ type: 'int', nullable: true })
  Col36: number;

  @Column({ type: 'int', nullable: true })
  Col37: number;

  @Column({ type: 'int', nullable: true })
  Col38: number;

  @Column({ type: 'int', nullable: true })
  Col39: number;

  @Column({ type: 'int', nullable: true })
  Col40: number;

  @Column({ type: 'int', nullable: true })
  Col41: number;

  @Column({ type: 'int', nullable: true })
  Col42: number;

  @Column({ type: 'int', nullable: true })
  Col43: number;

  @Column({ type: 'int', nullable: true })
  Col44: number;

  @Column({ type: 'int', nullable: true })
  Col45: number;

  @Column({ type: 'int', nullable: true })
  Col46: number;

  @Column({ type: 'int', nullable: true })
  Col47: number;

  @Column({ type: 'int', nullable: true })
  Col48: number;

  @Column({ type: 'int', nullable: true })
  Col49: number;

  @Column({ type: 'int', nullable: true })
  Col50: number;

  @Column({ type: 'int', nullable: true })
  Col51: number;

  @Column({ type: 'int', nullable: true })
  Col52: number;

  @Column({ type: 'int', nullable: true })
  Col53: number;

  @Column({ type: 'int', nullable: true })
  Col54: number;

  @Column({ type: 'int', nullable: true })
  Col55: number;

  @Column({ type: 'int', nullable: true })
  Col56: number;

  @Column({ type: 'int', nullable: true })
  Col57: number;

  @Column({ type: 'int', nullable: true })
  Col58: number;

  @Column({ type: 'int', nullable: true })
  Col59: number;

  @Column({ type: 'int', nullable: true })
  Col60: number;

  @Column({ type: 'int', nullable: true })
  Col61: number;

  @Column({ type: 'int', nullable: true })
  Col62: number;

  @Column({ type: 'int', nullable: true })
  Col63: number;

  @Column({ type: 'int', nullable: true })
  Col64: number;

  @Column({ type: 'int', nullable: true })
  Col65: number;

  @Column({ type: 'int', nullable: true })
  Col66: number;

  @Column({ type: 'int', nullable: true })
  Col67: number;

  @Column({ type: 'int', nullable: true })
  Col68: number;

  @Column({ type: 'int', nullable: true })
  Col69: number;

  @Column({ type: 'int', nullable: true })
  Col70: number;

  @Column({ type: 'int', nullable: true })
  Col71: number;

  @Column({ type: 'int', nullable: true })
  Col72: number;

  @Column({ type: 'int', nullable: true })
  Col73: number;

  @Column({ type: 'int', nullable: true })
  Col74: number;

  @Column({ type: 'int', nullable: true })
  Col75: number;

  @Column({ type: 'int', nullable: true })
  Col76: number;

  @Column({ type: 'int', nullable: true })
  Col77: number;

  @Column({ type: 'int', nullable: true })
  Col78: number;

  @Column({ type: 'int', nullable: true })
  Col79: number;

  @Column({ type: 'int', nullable: true })
  Col80: number;

  @Column({ type: 'int', nullable: true })
  Col81: number;

  @Column({ type: 'int', nullable: true })
  Col82: number;

  @Column({ type: 'int', nullable: true })
  Col83: number;

  @Column({ type: 'int', nullable: true })
  Col84: number;

  @Column({ type: 'int', nullable: true })
  Col85: number;

  @Column({ type: 'int', nullable: true })
  Col86: number;

  @Column({ type: 'int', nullable: true })
  Col87: number;

  @Column({ type: 'int', nullable: true })
  Col88: number;

  @Column({ type: 'int', nullable: true })
  Col89: number;

  @Column({ type: 'nvarchar', length: 8, nullable: true })
  Col90: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Col91: string;

  @Column({ type: 'nvarchar', length: 60, nullable: true })
  Col92: string;

  @Column({ type: 'nvarchar', length: 60, nullable: true })
  Col93: string;

  @Column({ type: 'datetime', nullable: true })
  CreateDate: Date;

  @Column({ type: 'datetime', nullable: true })
  ModifyDate: Date;

  @Column({ type: 'int', nullable: true })
  ImportID: number;

  @Column({ type: 'nvarchar', length: 6, nullable: true })
  Col10Ref: string;

  @Column({ type: 'nvarchar', length: 6, nullable: true })
  Col12Ref: string;

  @Column({ type: 'nvarchar', length: 6, nullable: true })
  Col14Ref: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ThirdId: string;

  @Column({ type: 'nvarchar', length: 60, nullable: true })
  Col94: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col56Other: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col73Other: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col89Other: string;

  @Column({ type: 'int', nullable: true })
  Col56Check: number;

  @Column({ type: 'int', nullable: true })
  Col73Check: number;

  @Column({ type: 'int', nullable: true })
  Col89Check: number;

  @Column({ type: 'int', nullable: true })
  KeyInUserID: number;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col95: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col96: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col97: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col98: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col99: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col100: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col101: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col102: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col103: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ToHospId: string;
}