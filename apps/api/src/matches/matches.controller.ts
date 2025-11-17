import {
    Controller,
    Get,
    UseGuards,
    Patch,
    Body,
    Param,
    Post,
    Delete,
    UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser } from 'src/auth/current-user.decorator';
import { JwtUser } from 'src/auth/jwt.strategy';
import { MatchesService } from './matches.service';
import { AuthGuard } from '@nestjs/passport';
import { MatchCreateIn, MatchUpdateIn } from '@repo/api/matches';

@Controller('matches')
export class MatchesController {
    constructor(private matchesService: MatchesService) { }

    @UseGuards(AuthGuard('jwt'))
    @Get()
    findAll() {
        return this.matchesService.findAll();
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('me')
    async findMyMatches(@CurrentUser() auth: JwtUser) {
        console.log(auth);
        if (!auth || !auth.userId) {
            throw new UnauthorizedException();
        }

        return this.matchesService.findUserMatches(auth.userId);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.matchesService.findOne(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post()
    create(@Body() matchData: MatchCreateIn) {
        return this.matchesService.createMatch(matchData);
    }

    @UseGuards(AuthGuard('jwt'))
    @Patch(':id')
    update(@Param('id') id: string, @Body() matchData: MatchUpdateIn) {
        return this.matchesService.updateMatchById(id, matchData);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.matchesService.deleteMatchById(id);
    }
}