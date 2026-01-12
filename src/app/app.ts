import { Component, signal, computed, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  protected readonly title = signal('final');

  protected readonly products = signal<any[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly query = signal('');
  protected readonly cart = signal<any[]>(JSON.parse(localStorage.getItem('cart') || '[]'));
  protected readonly shopImage = signal<string | null>(localStorage.getItem('shopImage') || null);
  protected readonly selectedProduct = signal<any | null>(null);

  protected readonly filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.products();
    return this.products().filter((p) =>
      (p.title || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
    );
  });

  async ngOnInit() {
    this.loading.set(true);
    try {
      const res = await fetch('https://dummyjson.com/products');
      const json = await res.json();
      this.products.set(json.products || []);
    } catch (e: any) {
      this.error.set(String(e || 'Failed to fetch products'));
    } finally {
      this.loading.set(false);
    }
  }

  protected addToCart(p: any) {
    const newCart = [...this.cart(), p];
    this.cart.set(newCart);
    try {
      localStorage.setItem('cart', JSON.stringify(newCart));
    } catch {}
  }

  protected onSearch(e: Event) {
    const val = (e.target as HTMLInputElement).value || '';
    this.query.set(val);
  }

  protected onShopImageChange(e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.shopImage.set(result);
      try {
        localStorage.setItem('shopImage', result);
      } catch {}
    };
    reader.readAsDataURL(file);
  }

  protected openProduct(p: any) {
    this.selectedProduct.set(p);
    try {
      const el = document.getElementById('productModal');
      if (el && (window as any).bootstrap) {
        new (window as any).bootstrap.Modal(el).show();
      }
    } catch {}
  }

  protected closeProduct() {
    try {
      const el = document.getElementById('productModal');
      if (el && (window as any).bootstrap) {
        new (window as any).bootstrap.Modal(el).hide();
      }
    } catch {}
    this.selectedProduct.set(null);
  }

  protected removeFromCart(index: number) {
    const newCart = this.cart().slice();
    newCart.splice(index, 1);
    this.cart.set(newCart);
    try {
      localStorage.setItem('cart', JSON.stringify(newCart));
    } catch {}
  }

  protected clearCart() {
    this.cart.set([]);
    try {
      localStorage.setItem('cart', JSON.stringify([]));
    } catch {}
  }

  protected readonly cartTotal = computed(() => {
    return this.cart().reduce((sum, item) => sum + (item.price || 0), 0);
  });
}
