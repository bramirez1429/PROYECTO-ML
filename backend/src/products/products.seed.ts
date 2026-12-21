import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { CreateProductDto, ProductCategory } from './dto/create-product.dto';
import { ProductsRepository } from './products.repository';

const groups: Array<[ProductCategory, string, string[]]> = [
  [
    'girls',
    'GN',
    [
      'Arcoíris algodón',
      'Flores suaves',
      'Unicornio brillante',
      'Rayas pastel',
      'Gatita alegre',
      'Corazones',
      'Mariposas',
      'Estrellas',
      'Frutillas',
      'Jardín feliz',
    ],
  ],
  [
    'boys',
    'BN',
    [
      'Dinosaurio',
      'Cohete espacial',
      'Tiburón azul',
      'Aventura urbana',
      'Robot',
      'Camión',
      'Básquet',
      'Explorador',
      'Superhéroe',
      'Skate',
    ],
  ],
  [
    'women',
    'WM',
    [
      'Básica premium',
      'Cuello V',
      'Oversize algodón',
      'Lino liviano',
      'Rayada clásica',
      'Manga japonesa',
      'Estampada floral',
      'Canalé',
      'Minimal',
      'Relax fit',
    ],
  ],
  [
    'men',
    'MN',
    [
      'Algodón clásica',
      'Henley',
      'Polo jersey',
      'Estampada vintage',
      'Cuello redondo',
      'Slim fit',
      'Bolsillo frontal',
      'Rayada marina',
      'Deportiva',
      'Urbana',
    ],
  ],
  [
    'jeans',
    'JN',
    [
      'Skinny azul',
      'Recto índigo',
      'Mom fit',
      'Wide leg',
      'Slim negro',
      'Chupín gris',
      'Boyfriend',
      'Bota recta',
      'Cargo denim',
      'Clásico azul',
    ],
  ],
  [
    'dresses',
    'DR',
    [
      'Floral midi',
      'Lino natural',
      'Satén noche',
      'Cruzado rojo',
      'Camisa celeste',
      'Punto negro',
      'Estampado verano',
      'Volados',
      'Minimal beige',
      'Fiesta azul',
    ],
  ],
  [
    'skirts',
    'SK',
    [
      'Plisada negra',
      'Denim midi',
      'Satinada verde',
      'Tableada',
      'Lino arena',
      'Mini jean',
      'Floral',
      'Portafolio',
      'Punto gris',
      'Larga boho',
    ],
  ],
];
const catalog: CreateProductDto[] = groups.flatMap(([category, prefix, names], group) =>
  names.map((name, index) => ({
    sku: `${prefix}-${String(index + 1).padStart(3, '0')}`,
    name:
      category === 'jeans'
        ? `Jean ${name}`
        : `${category === 'dresses' ? 'Vestido' : category === 'skirts' ? 'Pollera' : 'Remera'} ${name}`,
    category,
    price: 12900 + group * 2400 + index * 850,
    stock: index === 9 ? 0 : index === 8 ? 2 : 6 + ((group * 3 + index * 5) % 25),
    description: `${name}, prenda cómoda de calidad para uso diario.`,
  })),
);

@Injectable()
export class ProductsSeed implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly products: ProductsRepository,
  ) {}
  async onApplicationBootstrap(): Promise<void> {
    const [seller] = await this.users.find({ order: { createdAt: 'ASC' }, take: 1 });
    if (seller) await this.products.seed(seller.id, catalog);
  }
}
