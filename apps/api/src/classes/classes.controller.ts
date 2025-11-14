import {
    Controller,
    Get,
    UseGuards,
    Patch,
    Body,
    Param,
    Post,
    Delete,
} from '@nestjs/common';
import { ClassesService } from './classes.service';
import { AuthGuard } from '@nestjs/passport';
import { ClassCreateIn, ClassUpdateIn } from '@repo/api/classes';

@Controller('classes')
export class ClassesController {
    constructor(private classesService: ClassesService) { }

  
    // endpoints : fetch all classes (table : classes) 
    @UseGuards(AuthGuard('jwt'))
    @Get()
    findAll() {
        return this.classesService.findAll();
    }

    @UseGuards(AuthGuard('jwt'))
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.classesService.findOne(id);
    }

    // endpoints : create a class (table : classes )
    @UseGuards(AuthGuard('jwt'))
    @Post()
    createClass(@Body() createClassDto: ClassCreateIn) {
        return this.classesService.createClass(createClassDto);
    }

    //@UseGuards(AuthGuard('jwt'))
    @Patch(':id')
    updateClassById(@Param('id') id: string, @Body() updateClassDto: ClassUpdateIn) {
        return this.classesService.updateClassById(id, updateClassDto);
    }

    //@UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    deleteClassById(@Param('id') id: string) {
        return this.classesService.deleteClassById(id);
    }
}
