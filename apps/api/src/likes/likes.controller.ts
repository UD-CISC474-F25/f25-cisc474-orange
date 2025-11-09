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
import { LikesService } from './likes.service';
import { AuthGuard } from '@nestjs/passport';
import { LikeCreateIn, LikeUpdateIn } from '@repo/api/likes';


@Controller('likes')
export class LikesController {
    constructor(private  likesService: LikesService) {}
    
    @UseGuards(AuthGuard('jwt'))
    @Get()
    findAll() {
        return this.likesService.findAll();
    }

    @UseGuards(AuthGuard('jwt'))
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.likesService.findOne(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post()
    createLike(@Body() createLikeDto: LikeCreateIn) {
        return this.likesService.createLike(createLikeDto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Patch(':id')
    updateLikeById(@Param('id') id: string, @Body() updateLikeDto: LikeUpdateIn) {
        return this.likesService.updateLikeById(id, updateLikeDto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    deleteLikeById(@Param('id') id: string) {
        return this.likesService.deleteLikeById(id);
    }
}
