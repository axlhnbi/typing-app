import { Component } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { global } from 'src/config/global';
import { UtilityService } from 'src/services/utility/utility.service';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { EmailComposer } from '@awesome-cordova-plugins/email-composer/ngx';
import { EmailComposerOptions } from '@awesome-cordova-plugins/email-composer';
import { EmailComposer as EC } from 'capacitor-email-composer'

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss']
})
export class Tab2Page {

  constructor(
    public utility: UtilityService,
    private emailComposer: EmailComposer
  ) {}

  list: any;
  isActionSheetOpen = false;
  id = '';
  
  public actionSheetButtons = [
    {
      text: 'Kirim',
      data: {
        action: 'send',
      },
    },
    {
      text: 'Hapus',
      role: 'destructive',
      data: {
        action: 'delete',
      }
    },
    {
      text: 'Batal',
      role: 'cancel',
      data: {
        action: 'cancel',
      },
    },
  ];

  ionViewWillEnter(){
    this.getDataFromLocalStorage();
  }

  async getDataFromLocalStorage(){
    const { value } = await Preferences.get({ key: global.data_local_storage_name });
    if(value){
      const parsValue = JSON.parse(value);
      this.list = parsValue;
    }else{
      this.list = [];
    }
  }

  setOpen(isOpen: boolean, id: string) {
    this.id = id;
    this.isActionSheetOpen = isOpen;
  }

  async onDismissActionSheet(event: any){
    this.isActionSheetOpen = false;
    if(event.detail.data){
      switch(event.detail.data.action){
        case 'delete':
          await this.onDeleteData();
          this.id = '';
          break;
        case 'send':
          await this.writeFileToJson()
          break;
        default:
          
      }
    }
    
  }

  onShowData(data: any){
    console.log(data);
  }

  async onDeleteData(){
    let newList = [];

    for(let item of this.list){
      if(item.id !== this.id){
        newList.push(item);
      }
    }
    
    await Preferences.set({
      key: global.data_local_storage_name,
      value: JSON.stringify(newList)
    });

    await this.getDataFromLocalStorage();
  }

  async writeFileToJson(){
    this.utility.showLoader(true);
    const index = this.list.findIndex((item: any) => item.id === this.id);

    await Filesystem.writeFile({
      path: 'data.json',
      data: JSON.stringify(this.list[index]),
      directory: Directory.Cache,
      encoding: Encoding.UTF8
    }).then( data => {
      console.log(data);
      this.openEmailComposerCap(data.uri);
    });
  }

  // untuk apk build
  async openEmailComposer(index: number, attachment: any){
    const email: EmailComposerOptions = {
      app: 'gmail',
      to: 'yesayamaulanasigala@gmail.com',
      subject: 'Data Typing',
      attachments: [attachment],
      body: `Hey, this is a data ${this.list[index]['id']} from typing-app`
    }

    this.utility.dismissLoader();
    await this.emailComposer.open(email);
  }

  async openEmailComposerCap(path: any){
    EC.open({
      attachments: [{
        type: 'absolute',
        path
      }]
    })
  }
}
