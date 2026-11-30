import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

// Datos que llegan del frontend para crear una transacción.
// Nunca llega el número de tarjeta: solo el token que genera el proveedor de pagos.

export class CustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @IsEmail()
  @MaxLength(100)
  email: string;

  @Matches(/^[0-9]{7,15}$/, { message: 'phone debe tener entre 7 y 15 dígitos' })
  phone: string;
}

export class DeliveryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  address: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  city: string;
}

export class CreateTransactionDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsInt()
  @Min(1)
  @Max(10)
  quantity: number;

  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @IsObject()
  @ValidateNested()
  @Type(() => DeliveryDto)
  delivery: DeliveryDto;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  cardToken: string;

  @IsInt()
  @Min(1)
  @Max(36)
  installments: number;
}
