import { Injectable } from '@angular/core';
import { UtilityService } from '../utility/utility.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { global }  from 'src/config/global';
import { Observable, throwError } from 'rxjs';
import { NetworkService } from '../network/network.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(
    private network: NetworkService,
    private http: HttpClient,
    public utility: UtilityService,
  ) { }

  register(data: any): Observable <any> {
    if(this.network.isOnline()){
      let headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
      let options = { headers: headers };
      let body = this.utility.formData(data);
      return this.http.post(global.url_api + 'register.php', body, options).pipe(
        map(res => res)
      );
    }else{
      this.utility.dismissLoader();
      this.network.showToastOffline();
      return throwError("No internet connection");
    }
  }

  login(data: any): Observable <any> {
    if(this.network.isOnline()){
      let headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
      let options = { headers: headers };
      let body = this.utility.formData(data);
      return this.http.post(global.url_api + 'login.php', body, options).pipe(
        map(res => res)
      );
    }else{
      this.utility.dismissLoader();
      this.network.showToastOffline();
      return throwError("No internet connection");
    }
  }

  profile(data: any): Observable <any> {
    if(this.network.isOnline()){
      let headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
      let options = { headers: headers };
      let body = this.utility.formData(data);
      return this.http.post(global.url_api + 'profil.php', body, options).pipe(
        map(res => res)
      );
    }else{
      this.utility.dismissLoader();
      this.network.showToastOffline();
      return throwError("No internet connection");
    }
  }
  
}
