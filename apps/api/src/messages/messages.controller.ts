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
import { MessagesService } from './messages.service';
import { AuthGuard } from '@nestjs/passport';
import { MessageCreateIn, MessageUpdateIn } from '@repo/api/messages';

@Controller('messages')
export class MessagesController {
    constructor(private messagesService: MessagesService) { }

    @UseGuards(AuthGuard('jwt'))
    @Get()
    findAll() {
        return this.messagesService.findAll();
    }
    @UseGuards(AuthGuard('jwt'))
    @Get('match/:matchId')
    getAllMessagesforMatch(@Param('matchId') matchId: string) {
        return this.messagesService.findByMatchId(matchId)
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('match/:matchId')
    getAllMessagesforMatch(@Param('matchId') matchId: string) {
        return this.messagesService.findByMatchId(matchId)
    }

    @UseGuards(AuthGuard('jwt'))
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.messagesService.findOne(id);
    }
  
    @UseGuards(AuthGuard('jwt'))
    @Post()
    createMessage(@Body() createMessageDto: MessageCreateIn) {
        return this.messagesService.createMessage(createMessageDto);
    }
    @UseGuards(AuthGuard('jwt'))
    @Get('id/:matchId')
    getAllMessagesforId(@Param('matchId') matchId: string){
        return this.messagesService.findByMatchId(matchId)
    }
    @UseGuards(AuthGuard('jwt'))
    @Patch(':id')
    updateMessageById(@Param('id') id: string, @Body() updateMessageDto: MessageUpdateIn) {
        return this.messagesService.updateMessageById(id, updateMessageDto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    deleteMessageById(@Param('id') id: string) {
        return this.messagesService.deleteMessageById(id);
    }
}
