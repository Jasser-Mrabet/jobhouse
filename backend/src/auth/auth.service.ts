import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { User } from 'src/user/entities/user.entity';
import { UserService } from 'src/user/user.service';
import { AccessToken } from './access-token.interface';
import { Role } from 'src/user/Role';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user: any = await this.userService.findOneBy(email);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    return isPasswordValid ? user : null;
  }

  async login(email: string, password: string): Promise<AccessToken> {
    const user = await this.validateUser(email, password);

    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    

    const payload = {
      email: user.email,
      id: user.id,
      role: user.role,
      username: user.name,
      
    };

    return { ...payload,access_token: this.jwtService.sign(payload) };
  }

  async register(userDto: CreateUserDto): Promise<String> {

    const existingUser = await this.userService.findOneBy(userDto.email);
    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    userDto.role = userDto.role || Role.HIRER;

    const hashedPassword = await bcrypt.hash(userDto.password, 10);
    const newUser: any = { ...userDto, password: hashedPassword };

    await this.userService.create(newUser);

    const token = this.jwtService.sign(
      { email: userDto.email, purpose: 'verify' },
      { expiresIn: '15m' }
    );
   
      return JSON.stringify({ message: 'User registered successfully' }) ;

  }


  async updatePassword(token: string, newPassword: string): Promise<void> {
    try {
      const payload: any = this.jwtService.decode(token);
      if (payload.purpose !== 'reset') {
        throw new BadRequestException('Invalid token');
      }
      console.log(payload)
      const user = await this.userService.findOneBy(payload.email);
      if (!user) throw new BadRequestException('User not found');

      const hashed = await bcrypt.hash(newPassword, 10);
            console.log(user.password)

      user.password = hashed;
            console.log(hashed)

      await this.userService.update(user.id, user);
    } catch (e ){
      throw new BadRequestException(e.message);
    }
  }


}
