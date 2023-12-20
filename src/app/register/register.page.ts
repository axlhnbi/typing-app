import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { global } from 'src/config/global';
import { UtilityService } from 'src/services/utility/utility.service';
import { UserService } from 'src/services/user/user.service';
import { Preferences } from '@capacitor/preferences';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {

  constructor(
    private navCtrl: NavController,
    private userServ: UserService,
    public utility: UtilityService
  ) { }

  public global = global;
  isShowPassword = false;
  isShowCPassword = false;

  nim = '';
  name = '';
  password = '';
  cpassword = '';
  gender = '';
  year_of_birth = '';

  errNimMsg = 'NIM harus diisi!';

  ngOnInit() {
  }

  openPage(page: string){
    this.navCtrl.navigateRoot(page);
  }

  changeIshowPassword(){
    this.isShowPassword = !this.isShowPassword;
  }

  changeIshowCPassword(){
    this.isShowCPassword = !this.isShowCPassword;
  }

  validateRegister(){
    if(!this.nim){
      this.utility.showAlert('Oops', 'NIM tidak boleh kosong!');
      return;
    }

    if(!this.name){
      this.utility.showAlert('Oops', 'Nama tidak boleh kosong!');
      return;
    }

    if(!this.gender){
      this.utility.showAlert('Oops', 'Harus pilih jenis kelamin!');
      return;
    }

    if(!this.year_of_birth){
      this.utility.showAlert('Oops', 'Tahun lahir tidak boleh kosong!');
      return;
    }

    if(!this.password){
      this.utility.showAlert('Oops', 'Password tidak boleh kosong!');
      return;
    }

    if(!this.cpassword){
      this.utility.showAlert('Oops', 'Konfirmasi password tidak boleh kosong!');
      return;
    }

    if(this.password !== this.cpassword){
      this.utility.showAlert('Oops', 'Password dan konfirmasi password harus sama');
      return;
    }

    this.register();
  }

  register(){
    this.utility.showLoader(true);
    const body = {
      nim: this.nim,
      name: this.name,
      password: this.password,
      gender: this.gender,
      year_of_birth: this.year_of_birth
    }

    this.userServ.register(body).subscribe(async res => {
      this.utility.dismissLoader();
      if(res.status == 200){
        await Preferences.set({
          key: global.db_user,
          value: JSON.stringify(res.data)
        });
        this.navCtrl.navigateRoot('/tabs/tab1');
      }else{
        if(res.status == 500 && res.message == 'Duplicate entry nim'){
          this.utility.showAlert('Oops', 'NIM yang dimasukan sudah terdaftar sebelumnya!')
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
