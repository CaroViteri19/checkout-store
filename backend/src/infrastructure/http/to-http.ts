import {
  BadGatewayException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Result } from '../../shared/result';

// Convierte el resultado de un caso de uso en respuesta HTTP.
// Si es ok devuelve el valor; si es error lanza la excepción HTTP que corresponde.
export function toHttp<T>(result: Result<T>): T {
  if (result.ok) {
    return result.value;
  }
  const { code, message } = result.error;
  if (code === 'NOT_FOUND') throw new NotFoundException(message);
  if (code === 'OUT_OF_STOCK') throw new ConflictException(message);
  throw new BadGatewayException(message);
}
