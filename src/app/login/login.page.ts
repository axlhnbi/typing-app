import { Component, OnInit } from '@angular/core';
import { global } from 'src/config/global';
import { NavController } from '@ionic/angular';
import { UtilityService } from 'src/services/utility/utility.service';
import { UserService } from 'src/services/user/user.service';
import { Preferences } from '@capacitor/preferences';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  constructor(
    private navCtrl: NavController,
    private userServ: UserService,
    public utility: UtilityService
  ) { }

  public global = global;
  isShowPassword = false;

  nim = '';
  password = '';

  ngOnInit() {
  }

  changeIshowPassword(){
    this.isShowPassword = !this.isShowPassword;
  }

  openPage(page: string){
    this.navCtrl.navigateRoot(page);
  }

  validateLogin(){
    if(!this.nim){
      this.utility.showAlert('Oops', 'NIM tidak boleh kosong!');
      return;
    }

    if(!this.password){
      this.utility.showAlert('Oops', 'Password tidak boleh kosong!');
      return;
    }

    this.login();
  }

  login(){
    this.utility.showLoader(true);
    const body = {
      nim: this.nim,
      password: this.password
    }
    this.userServ.login(body).subscribe(async res => {
      this.utility.dismissLoader();
      if(res.status == 200){
        await Preferences.set({
          key: global.db_user,
          value: JSON.stringify(res.data)
        });
        this.navCtrl.navigateRoot('/tabs/tab1');
      }else{
        if(res.status == 404 || res.status == 403){
          this.utility.showAlert('Oops','NIM atau kata sandi tidak tepat!');
        }else{
          this.utility.showToast('top', 'Oops.. ' + res.message);
        }
      }
    }, async err => {
      this.utility.dismissLoader();
      if(err !== 'No internet connection') {
        this.utility.showToast('top', 'Oops.. ' + err.error.message);
      }
    });
  }

}
