import { Controller, Post, UseInterceptors, UploadedFile, Body, BadRequestException, Res } from '@nestjs/common';
import { Response } from 'express';
import * as fs from 'fs';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

@Controller('fileupload')
export class FileUploadController {
    //#region 資料上傳
    @Post('referralcard/upload')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: (req, file, callback) => {
                const ext = extname(file.originalname).toLowerCase();
                if (['.pdf'].includes(ext)) {
                    // PDF 存入 File 資料夾
                    callback(null, join(__dirname, '../../../', 'uploads/referralcard/File'));
                } else {
                    // 其他檔案存入 Image 資料夾
                    callback(null, join(__dirname, '../../../', 'uploads/referralcard/Image'));
                }
            },
            filename: (req, file, callback) => {
                const fileName = `${Date.now()}${extname(file.originalname)}`;
                callback(null, fileName);
            }
        })
    }))
    async uploadFile(@UploadedFile() file): Promise<any> {
        if (!file) {
            throw new BadRequestException('未選擇檔案');
        }

        return {
            success: true,
            fileName: file.filename
        };
    }
    // @Post('referralcard/upload')
    // @UseInterceptors(FileInterceptor('file', {
    //     storage: diskStorage({
    //         destination: (req, file, callback) => {
    //             const ext = extname(file.originalname).toLowerCase();
    //             if (['.pdf'].includes(ext)) {
    //                 // PDF 存入 File 資料夾
    //                 callback(null, join(__dirname, '../../../', 'uploads/childcase/File'));
    //             } else if (['.png', '.jpg', '.jpeg', '.gif', '.bmp'].includes(ext)) {
    //                 // 圖片存入 Image 資料夾
    //                 callback(null, join(__dirname, '../../../', 'uploads/childcase/Image'));
    //             } else {
    //                 // 不符合的副檔名
    //                 return callback(new BadRequestException('只允許上傳圖片或PDF檔案'), null);
    //             }
    //         },
    //         filename: (req, file, callback) => {
    //             const fileName = `${Date.now()}${extname(file.originalname)}`;
    //             callback(null, fileName);
    //         }
    //     }),
    //     fileFilter: (req, file, callback) => {
    //         const ext = extname(file.originalname).toLowerCase();
    //         if (ALLOWED_EXTENSIONS.includes(ext)) {
    //             callback(null, true);
    //         } else {
    //             callback(new BadRequestException('只允許上傳圖片或PDF檔案'), false);
    //         }
    //     }
    // }))
    // async uploadFile(@UploadedFile() file, @Body() data: any): Promise<any> {
    //     if (!file) {
    //         throw new BadRequestException('未選擇檔案或檔案格式不符');
    //     }
    //     // 可根據需求將檔案資訊與data存入DB
    //     return {
    //         success: true,
    //         message: '上傳成功',
    //         fileName: file.filename,
    //         originalName: file.originalname,
    //         ...data
    //     };
    // }

    @Post('referralcard/delete')
    async deleteReferralCard(@Body('fileName') fileName: string) {
        const ext = extname(fileName).toLowerCase();
        let filePath: string;

        // 判斷檔案應該從哪個資料夾刪除
        if (['.pdf'].includes(ext)) {
            filePath = join(__dirname, '../../../', 'uploads/referralcard/File', fileName);
        } else if (['.png', '.jpg', '.jpeg', '.gif', '.bmp'].includes(ext)) {
            filePath = join(__dirname, '../../../', 'uploads/referralcard/Image', fileName);
        }

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return { success: true };
        } else {
            return { success: false, message: '找不到檔案' };
        }
    }
    //#endregion

    // @Post('referralcard/upload')
    // @UseInterceptors(FileInterceptor('file', {
    //     storage: diskStorage({
    //         destination: join(__dirname, '../../../', 'uploads/childcase'),
    //         filename: (req, file, callback) => {
    //             const fileName = `${Date.now()}${extname(file.originalname)}`;
    //             callback(null, fileName);
    //         }
    //     }),
    //     fileFilter: (req, file, callback) => {
    //         const ext = extname(file.originalname).toLowerCase();
    //         if (ALLOWED_EXTENSIONS.includes(ext)) {
    //             callback(null, true);
    //         } else {
    //             callback(new BadRequestException('只允許上傳圖片或PDF檔案'), false);
    //         }
    //     }
    // }))
    // async uploadFile(@UploadedFile() file, @Body() data: any): Promise<any> {
    //     if (!file) {
    //         throw new BadRequestException('未選擇檔案或檔案格式不符');
    //     }
    //     // 可根據需求將檔案資訊與data存入DB
    //     return {
    //         message: '上傳成功',
    //         fileName: file.filename,
    //         originalName: file.originalname,
    //         ...data
    //     };
    // }

    // @Post('referralcard/delete')
    // async deleteReferralCard(@Body('fileName') fileName: string, @Res() res: Response) {
    //     const filePath = join(__dirname, '../../../', 'uploads/childcase', fileName);
    //     if (fs.existsSync(filePath)) {
    //         fs.unlinkSync(filePath);
    //         return res.status(200).send({ success: true });
    //     } else {
    //         return res.status(404).send({ success: false, message: 'File not found' });
    //     }
    // }
    //#endregion

    //#region 線上簽名
    @Post('signature/upload')
    async uploadSignature(@Body('signature') signature: string, @Res() res: Response) {
        // 解析 base64
        const matches = signature.match(/^data:image\/png;base64,(.+)$/);
        if (!matches) return res.status(400).send({ success: false, message: '格式錯誤' });
        const buffer = Buffer.from(matches[1], 'base64');
        const fileName = `${Date.now()}.png`;
        const filePath = join(__dirname, '../../../', 'uploads/signature', fileName);
        fs.writeFileSync(filePath, buffer);
        return res.status(200).send({ success: true, fileName });
    }

    @Post('signature/delete')
    async deleteSignature(@Body('fileName') fileName: string) {
        const filePath = join(__dirname, '../../../', 'uploads/signature', fileName);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return { success: true } ;
        } else {
            return { success: false, message: '找不到檔案' };
        }
    }
    //#endregion
}
