// Auto-generated API client for DSH
import { httpClient } from '@bthwani/http-core';

export class DSHClient {
  async captainorderaccept(): Promise<any> {
    return httpClient.patch('/dls/captains/orders/{order_id}');
  }

  async captainorderacceptalt(): Promise<any> {
    return httpClient.patch('/dls/captains/orders/{order_id}/accept');
  }

  async captainorderchangewallet(data: any): Promise<any> {
    return httpClient.patch('/dls/captains/orders/{order_id}/change-wallet', data);
  }

  async captainorderdeliver(data: any): Promise<any> {
    return httpClient.patch('/dls/captains/orders/{order_id}/deliver', data);
  }

  async captainorderget(): Promise<any> {
    return httpClient.get('/dls/captains/orders/{order_id}');
  }

  async captainorderpickup(): Promise<any> {
    return httpClient.patch('/dls/captains/orders/{order_id}/pickup');
  }

  async captainorderslist(): Promise<any> {
    return httpClient.get('/dls/captains/orders');
  }

  async captainprofileget(): Promise<any> {
    return httpClient.get('/dls/captains/me');
  }

  async cartcouponapply(data: any): Promise<any> {
    return httpClient.post('/api/dls/cart/{cart_id}/coupon/apply', data);
  }

  async cartinit(data: any): Promise<any> {
    return httpClient.post('/api/dls/cart/init', data);
  }

  async cartitemadd(data: any): Promise<any> {
    return httpClient.post('/api/dls/cart/{cart_id}/items', data);
  }

  async cartitemupdate(data: any): Promise<any> {
    return httpClient.patch('/api/dls/cart/{cart_id}/items/{item_id}', data);
  }

  async cartprice(): Promise<any> {
    return httpClient.get('/api/dls/cart/{cart_id}/pricing');
  }

  async categoriesfeaturedlist(): Promise<any> {
    return httpClient.get('/api/dls/categories/featured');
  }

  async categorieslist(): Promise<any> {
    return httpClient.get('/api/dls/categories');
  }

  async categoryget(): Promise<any> {
    return httpClient.get('/api/dls/categories/{code}');
  }

  async checkoutpaymentmethodselect(data: any): Promise<any> {
    return httpClient.post('/api/dls/checkout/payment-method', data);
  }

  async customeraddresseslist(): Promise<any> {
    return httpClient.get('/dls/customers/addresses');
  }

  async customerpreferencesget(): Promise<any> {
    return httpClient.get('/dls/customers/preferences');
  }

  async customerprofileget(): Promise<any> {
    return httpClient.get('/dls/customers/me');
  }

}