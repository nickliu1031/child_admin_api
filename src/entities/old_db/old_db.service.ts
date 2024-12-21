import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormsHead } from './entity/formshead.entity';
import { Child } from './entity/child.entity';
import { MedicalInstitution } from './entity/medicalinstitution.entity';

@Injectable()
export class OldDbService {
   constructor(
    @InjectRepository(FormsHead, 'oldConnection')
    public readonly formsHeadRepository: Repository<FormsHead>,
    @InjectRepository(Child, 'oldConnection')
    public readonly childRepository: Repository<Child>,
    @InjectRepository(MedicalInstitution, 'oldConnection')
    public readonly medicalInstitutionRepository: Repository<MedicalInstitution>,
   ) {}

  // FormsHead CRUD 操作
  async getAllFormsHead(): Promise<FormsHead[]> {
    return this.formsHeadRepository.find();
  }

  async getFormsHeadById(ID: string): Promise<FormsHead | null> {
    return this.formsHeadRepository.findOne({ where: { ID } });
  }

  async createFormsHead(data: Partial<FormsHead>): Promise<FormsHead> {
    return this.formsHeadRepository.save(data);
  }

  async updateFormsHead(id: string, data: Partial<FormsHead>): Promise<void> {
    await this.formsHeadRepository.update(id, data);
  }

  async deleteFormsHead(id: string): Promise<void> {
    await this.formsHeadRepository.delete(id);
  }

  // Child CRUD 操作
  async getAllChildren(): Promise<Child[]> {
    return this.childRepository.find();
  }

  async getChildById(id: string): Promise<Child | null> {
    return this.childRepository.findOne({ where: { id } });
  }

  async createChild(data: Partial<Child>): Promise<Child> {
    return this.childRepository.save(data);
  }

  async updateChild(id: string, data: Partial<Child>): Promise<void> {
    await this.childRepository.update(id, data);
  }

  async deleteChild(id: string): Promise<void> {
    await this.childRepository.delete(id);
  }

  // MedicalInstitution CRUD 操作
  async getAllMedicalInstitutions(): Promise<MedicalInstitution[]> {
    return this.medicalInstitutionRepository.find();
  }

  async getMedicalInstitutionById(id: string): Promise<MedicalInstitution | null> {
    return this.medicalInstitutionRepository.findOne({ where: { id } });
  }

  async createMedicalInstitution(data: Partial<MedicalInstitution>): Promise<MedicalInstitution> {
    return this.medicalInstitutionRepository.save(data);
  }

  async updateMedicalInstitution(id: string, data: Partial<MedicalInstitution>): Promise<void> {
    await this.medicalInstitutionRepository.update(id, data);
  }

  async deleteMedicalInstitution(id: string): Promise<void> {
    await this.medicalInstitutionRepository.delete(id);
  }
}
