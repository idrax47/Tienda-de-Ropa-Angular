import { TestBed } from '@angular/core/testing';
import { CartService, type CartItem } from './cart.service';
import type { Product } from '../data/products';

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  name: 'Test product',
  price: 10,
  image: '',
  category: 'Test',
  description: 'Test',
  ...overrides,
});

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    // Aseguramos que localStorage no rompe los tests
    const store = {
      getItem: () => null,
      setItem: () => undefined,
    };
    spyOnProperty(window, 'localStorage', 'get').and.returnValue(store as any);

    TestBed.configureTestingModule({
      providers: [CartService],
    });
    service = TestBed.inject(CartService);
  });

  it('should start with an empty cart', () => {
    expect(service.items()).toEqual([]);
    expect(service.totalPrice()).toBe(0);
  });

  it('should add a product to the cart', () => {
    const product = makeProduct();
    service.add(product, 2);

    const items = service.items();
    expect(items.length).toBe(1);
    expect(items[0].product).toEqual(product);
    expect(items[0].quantity).toBe(2);
    expect(service.totalPrice()).toBe(20);
  });

  it('should increase quantity when adding same product', () => {
    const product = makeProduct({ id: 1 });
    service.add(product, 1);
    service.add(product, 3);

    const items = service.items();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(4);
  });

  it('should set quantity and remove when quantity is zero or less', () => {
    const product = makeProduct({ id: 1 });
    service.add(product, 2);

    service.setQuantity(1, 5);
    expect(service.items()[0].quantity).toBe(5);

    service.setQuantity(1, 0);
    expect(service.items().length).toBe(0);
  });

  it('should remove a product', () => {
    const p1 = makeProduct({ id: 1 });
    const p2 = makeProduct({ id: 2, name: 'Otro' });
    service.add(p1, 1);
    service.add(p2, 1);

    service.remove(1);

    const items = service.items();
    expect(items.length).toBe(1);
    expect(items[0].product.id).toBe(2);
  });

  it('should clear the cart', () => {
    const p1 = makeProduct({ id: 1 });
    service.add(p1, 1);

    service.clear();
    expect(service.items()).toEqual([]);
    expect(service.totalPrice()).toBe(0);
  });
});
