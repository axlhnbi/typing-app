import { Component } from '@angular/core';
import { UtilityService } from 'src/services/utility/utility.service';
import { NavController, AlertController } from '@ionic/angular';
import { Preferences } from '@capacitor/preferences';
import { global } from 'src/config/global';
import { UserService } from 'src/services/user/user.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss']
})
export class Tab3Page {

  id = '';
  auth_code = '';
  nim = '';

  profilData: any;

  constructor(
    private navCtrl: NavController,
    private userServ: UserService,
    private alertCtrl: AlertController,
    public utility: UtilityService
  ) {
    this.getUserData();
  }

  ionViewWillEnter(){
    this.profile();
  }


  async getUserData(){
    const { value }  = await Preferences.get({ key: global.db_user });
    if(value){
      const dataUser = JSON.parse(value);
      this.id = dataUser.id;
      this.auth_code = dataUser.auth_code;
      this.nim = dataUser.nim;
    }else{
      this.id = '';
      this.auth_code = '';
      this.nim = '';
    }
  }

  async profile(){  
    this.profilData = null;  
    const body = {
      id: this.id,
      auth_code: this.auth_code,
      nim: this.nim
    }
    this.userServ.profile(body).subscribe(async res => {
      this.utility.dismissLoader();
      if(res.status == 200){
        this.profilData =  res.data;
      }else{
        this.utility.showToast('top', 'Oops.. ' + res.message);
        this.profilData = null;
        if(res.status == 403){
          this.logout();
        }
      }
    }, async err => {
      this.profilData = null;
      this.utility.dismissLoader();
      if(err !== 'No internet connection') {
        this.utility.showToast('top', 'Oops.. ' + err.error.message);
      }
    });
  }

  async confirmLogout(){
    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi logout',
      subHeader: 'Apakah anda yakin untuk logout?',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Logout',
          handler: () => {
            this.logout();
          }
        }
      ]
    });
    alert.present();
  }

  logout(){
    this.utility.removeUserData();
    this.navCtrl.navigateRoot('/login');
  }

}
