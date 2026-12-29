#define _WIN32_WINNT 0x0601
#define _UNICODE
#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>
#include <setupapi.h>
#include <hidsdi.h>
#include <stdio.h>
static int signalDb,mode,oldDb,oldMode,estimate=-1,oldEstimate;
#define CLASS L"SCWBatteryWindow12"
#define RUN L"Software\\Microsoft\\Windows\\CurrentVersion\\Run"
#define NAME L"SCWBattery"
#define TRAY (WM_APP+10)
static NOTIFYICONDATAW ni;
static UINT taskbar;
static BOOL nl,added;
static int displayed=-99,lastPower=-1,power=0,lastUsb=-1,usb=0;
static HANDLE device=INVALID_HANDLE_VALUE;
static BOOL fast,capable;
static DWORD alerts;
#define PREFS L"Software\\SteamControllerWindows"
static void checkAlert(int n){
 static int warned=0;
 if(n>17||n<=-2)warned=0;
 else if(n>7&&warned==2)warned=1;
 if(!alerts||n<0||n>15||power==1||power==4||usb==1)return;
 int stage=n<=5?2:1;
 if(stage<=warned)return;
 NOTIFYICONDATAW popup=ni;popup.uFlags=NIF_INFO;popup.dwInfoFlags=NIIF_WARNING;
 lstrcpyW(popup.szInfoTitle,L"Steam Controller");
 swprintf(popup.szInfo,256,nl?L"Batterij %d%% - sluit de oplader aan.":L"Battery %d%% - connect the charger.",n);
 if(Shell_NotifyIconW(NIM_MODIFY,&popup))warned=stage;
}
static const WCHAR* txt(const WCHAR*,const WCHAR*);
static int query(void){
 unsigned char d[61]={7};
 if(!HidD_GetFeature(device,d,61)||memcmp(d+1,"SC13",4))return -3;
 mode=d[5];signalDb=d[6]?d[9]:0;capable=TRUE;
 power=d[8]==2?1:d[8]==1?2:0;
 static DWORD start;static int baseline=-1,prev;
 DWORD now=GetTickCount();int n=d[7];
 if(!d[6]||!n||power==1||n>prev||baseline<0){
  start=now;baseline=d[6]&&n&&power!=1?n:-1;estimate=-1;
 }else if(baseline-n>=3&&now-start>=300000)
  estimate=(int)(((ULONGLONG)(now-start)*n)/(60000u*(baseline-n)));
 prev=n;
 return !d[6]?-2:!n||n>100?-1:n;
}
static const WCHAR* txt(const WCHAR*en,const WCHAR*du){return nl?du:en;}
static int readBattery(void){
 power=usb=0;fast=capable=FALSE;
 if(device!=INVALID_HANDLE_VALUE){
  int value=query();if(value!=-3)return value;
  CloseHandle(device);device=INVALID_HANDLE_VALUE;
 }
 GUID g; HidD_GetHidGuid(&g);
 HDEVINFO devices=SetupDiGetClassDevsW(&g,NULL,NULL,DIGCF_PRESENT|DIGCF_DEVICEINTERFACE);
 if(devices==INVALID_HANDLE_VALUE)return -3;
 SP_DEVICE_INTERFACE_DATA iface={.cbSize=sizeof(iface)};
 int result=-3;
 for(DWORD i=0;SetupDiEnumDeviceInterfaces(devices,NULL,&g,i,&iface);i++){
  DWORD size=0;
  SetupDiGetDeviceInterfaceDetailW(devices,&iface,NULL,0,&size,NULL);
  if(size<sizeof(SP_DEVICE_INTERFACE_DETAIL_DATA_W))continue;
  PSP_DEVICE_INTERFACE_DETAIL_DATA_W d=calloc(1,size);
  if(!d)break;
  d->cbSize=sizeof(*d);
  HANDLE h=INVALID_HANDLE_VALUE;
  if(SetupDiGetDeviceInterfaceDetailW(devices,&iface,d,size,NULL,NULL)){
   CharLowerBuffW(d->DevicePath,lstrlenW(d->DevicePath));
   if(wcsstr(d->DevicePath,L"vid_045e&pid_0e60")||wcsstr(d->DevicePath,L"vid_28de&pid_130"))
    {
     h=CreateFileW(d->DevicePath,GENERIC_READ|GENERIC_WRITE,FILE_SHARE_READ|FILE_SHARE_WRITE,NULL,OPEN_EXISTING,0,NULL);
     if(h==INVALID_HANDLE_VALUE)h=CreateFileW(d->DevicePath,GENERIC_READ,FILE_SHARE_READ|FILE_SHARE_WRITE,NULL,OPEN_EXISTING,0,NULL);
    }
  }
  free(d);
  if(h==INVALID_HANDLE_VALUE)continue;
  PHIDP_PREPARSED_DATA prep;
  if(HidD_GetPreparsedData(h,&prep)){
   HIDP_CAPS caps;
   if(HidP_GetCaps(prep,&caps)==HIDP_STATUS_SUCCESS && caps.UsagePage==0xff53&&caps.Usage==1&&caps.FeatureReportByteLength==61){
    device=h;result=query();if(result==-3)device=INVALID_HANDLE_VALUE;
   }
   HidD_FreePreparsedData(prep);
  }
  if(device!=INVALID_HANDLE_VALUE)break;
  CloseHandle(h);
 }
 SetupDiDestroyDeviceInfoList(devices);
 return result;
}
static HICON number(int value){
 WCHAR s[8]=L"--"; if(value>=0)swprintf(s,8,L"%d",value);
 HDC screen=GetDC(NULL),dc=CreateCompatibleDC(screen);
 HBITMAP image=CreateCompatibleBitmap(screen,48,48),mask=CreateBitmap(48,48,1,1,NULL);
 HGDIOBJ old=SelectObject(dc,mask);PatBlt(dc,0,0,48,48,BLACKNESS);
 SelectObject(dc,image);
 RECT r={0,0,48,48};
 HBRUSH bg=CreateSolidBrush(value<0?RGB(73,79,99):value<10?RGB(184,25,48):value<20?RGB(179,75,0):RGB(0,93,76));
 FillRect(dc,&r,bg);DeleteObject(bg);SetBkMode(dc,TRANSPARENT);SetTextColor(dc,RGB(255,255,255));
 HFONT f=CreateFontW(value==100?-27:-39,0,0,0,FW_BOLD,0,0,0,DEFAULT_CHARSET,0,0,ANTIALIASED_QUALITY,0,L"Arial");
 HGDIOBJ of=SelectObject(dc,f);DrawTextW(dc,s,-1,&r,DT_CENTER|DT_VCENTER|DT_SINGLELINE);
 SelectObject(dc,of);SelectObject(dc,old);DeleteObject(f);
 if(value>=0&&value<100&&(power==1||power==4)){
  POINT bolt[]={{37,0},{47,0},{42,8},{48,8},{35,22},{38,12},{32,12}};
  HBRUSH yellow=CreateSolidBrush(RGB(255,230,60));
  HGDIOBJ ob=SelectObject(dc,yellow),op=SelectObject(dc,GetStockObject(BLACK_PEN));
  SelectObject(dc,image);Polygon(dc,bolt,7);SelectObject(dc,old);
  SelectObject(dc,ob);SelectObject(dc,op);DeleteObject(yellow);
 }
 ICONINFO ii={TRUE,0,0,mask,image};HICON ico=CreateIconIndirect(&ii);
 DeleteObject(image);DeleteObject(mask);DeleteDC(dc);ReleaseDC(NULL,screen);return ico;
}
static void refresh(void){
 int n=readBattery();
 SetTimer(ni.hWnd,1,fast?250:2000,NULL);
 if(n==displayed&&added&&lastPower==power&&lastUsb==usb&&oldDb==signalDb&&oldMode==mode&&oldEstimate==estimate)return;
 oldDb=signalDb;oldMode=mode;oldEstimate=estimate;
 lastPower=power;lastUsb=usb;
 if(ni.hIcon)DestroyIcon(ni.hIcon);
 ni.hIcon=number(n);
 if(n>=0)swprintf(ni.szTip,128,L"Steam  \x2022  %d%%",n);
 else lstrcpynW(ni.szTip,n==-3?txt(L"Connect a Steam 1.3.1 puck",L"Sluit een Steam 1.3.1-puck aan"):n==-2?txt(L"Steam controller offline",L"Steam-controller offline"):txt(L"Waiting for a battery reading",L"Wachten op batterijmeting"),128);
 if(n>=0)lstrcatW(ni.szTip,n==100?txt(L" - Full",L" - Vol"):power==4?txt(L" - Probably charging",L" - Waarschijnlijk aan het opladen"):power==1?txt(L" - Charging",L" - Bezig met opladen"):power?txt(L" - Discharging",L" - Ontladen"):txt(L" - Charging status unknown",L" - Laadstatus onbekend"));
 if(n>=-2){
  WCHAR info[64];swprintf(info,64,L" | %ls",mode?L"Xbox":L"Steam");lstrcatW(ni.szTip,info);
  if(signalDb){swprintf(info,64,L" | -%d dBm",signalDb);lstrcatW(ni.szTip,info);}
  if(estimate>=0){swprintf(info,64,L" | ~%d min",estimate);lstrcatW(ni.szTip,info);}
 }
 added=Shell_NotifyIconW(added?NIM_MODIFY:NIM_ADD,&ni);displayed=n;checkAlert(n);
}
static BOOL startup(void){
 return RegGetValueW(HKEY_CURRENT_USER,RUN,NAME,RRF_RT_REG_SZ,NULL,NULL,NULL)==ERROR_SUCCESS;
}
static void toggle(HWND w){
 LONG e;
 if(startup())e=RegDeleteKeyValueW(HKEY_CURRENT_USER,RUN,NAME);
 else{
  WCHAR file[MAX_PATH],cmd[MAX_PATH+16];
  if(GetModuleFileNameW(NULL,file,MAX_PATH)>=MAX_PATH)return;
  swprintf(cmd,MAX_PATH+16,L"\"%ls\" %ls",file,nl?L"nl":L"en");
  e=RegSetKeyValueW(HKEY_CURRENT_USER,RUN,NAME,REG_SZ,cmd,(lstrlenW(cmd)+1)*sizeof(WCHAR));
 }
 if(e!=ERROR_SUCCESS)MessageBoxW(w,txt(L"Could not change startup.",L"Automatisch starten wijzigen mislukt."),NAME,MB_ICONWARNING);
}
// Use the same per-user shortcut as the installer, including browser and language.
static void openPage(HWND w,BOOL health){
 WCHAR link[MAX_PATH];
 const WCHAR* suffix=health?L"\\Steam Controller for Windows\\Connection Health.lnk":L"\\Steam Controller for Windows\\Steam Controller for Windows.lnk";
 if(SUCCEEDED(SHGetFolderPathW(NULL,CSIDL_PROGRAMS,NULL,SHGFP_TYPE_CURRENT,link))
    && lstrlenW(link)+lstrlenW(suffix)+1<=ARRAYSIZE(link)){
  lstrcatW(link,suffix);
  if((INT_PTR)ShellExecuteW(w,L"open",link,NULL,NULL,SW_SHOWNORMAL)>32)return;
 }
 MessageBoxW(w,txt(L"Cannot open the wizard. Run setup again to restore the Start menu shortcut.",
   L"Kan de wizard niet openen. Voer de installatie opnieuw uit om de snelkoppeling in Start te herstellen."),
   L"Steam Battery",MB_ICONWARNING);
}
static LRESULT CALLBACK proc(HWND w,UINT m,WPARAM wp,LPARAM lp){
 static BOOL skipUp=FALSE;
 if(m==taskbar&&taskbar){added=FALSE;refresh();return 0;}
 switch(m){
 case WM_TIMER:
  if(wp==1){refresh();return 0;}
  if(wp==2){KillTimer(w,2);PostMessageW(w,TRAY,1,WM_CONTEXTMENU);}
  return 0;
 case TRAY:
  if(lp==WM_LBUTTONDOWN){skipUp=FALSE;return 0;}
  if(lp==WM_LBUTTONDBLCLK){
   KillTimer(w,2);skipUp=TRUE;openPage(w,FALSE);return 0;
  }
  if(lp==WM_LBUTTONUP){
   if(skipUp){skipUp=FALSE;return 0;}
   // Wait until a double-click has been ruled out.
   SetTimer(w,2,GetDoubleClickTime()+25,NULL);return 0;
  }
  if(lp==WM_RBUTTONUP||lp==WM_CONTEXTMENU){
   KillTimer(w,2);
   HMENU menu=CreatePopupMenu();POINT pt;GetCursorPos(&pt);
   AppendMenuW(menu,MF_DISABLED,0,ni.szTip);
   AppendMenuW(menu,MF_SEPARATOR,0,NULL);
   AppendMenuW(menu,0,4,txt(L"Open configuration",L"Configuratie openen"));
   SetMenuDefaultItem(menu,4,FALSE);
   AppendMenuW(menu,0,5,txt(L"Open Connection Health",L"Verbindingsstatus openen"));
   AppendMenuW(menu,capable?0:MF_GRAYED,6,txt(L"Restart puck",L"Puck herstarten"));
   AppendMenuW(menu,capable?0:MF_GRAYED,7,txt(L"Test vibration",L"Trilling testen"));
   AppendMenuW(menu,MF_SEPARATOR,0,NULL);
   AppendMenuW(menu,capable?0:MF_GRAYED,9,L"Steam");
   AppendMenuW(menu,capable?0:MF_GRAYED,10,L"Xbox");
   AppendMenuW(menu,capable?0:MF_GRAYED,11,txt(L"Controller off",L"Controller uitschakelen"));
   AppendMenuW(menu,alerts?MF_CHECKED:0,8,txt(L"Battery alerts (15% / 5%)",L"Batterijmeldingen (15% / 5%)"));
   AppendMenuW(menu,0,1,txt(L"Refresh",L"Vernieuwen"));
   AppendMenuW(menu,startup()?MF_CHECKED:0,2,txt(L"Start at sign-in",L"Starten bij aanmelden"));
   AppendMenuW(menu,0,3,txt(L"Exit",L"Afsluiten"));
   SetForegroundWindow(w);int id=TrackPopupMenu(menu,TPM_RIGHTBUTTON|TPM_RETURNCMD,pt.x,pt.y,0,w,NULL);
   DestroyMenu(menu);PostMessageW(w,WM_NULL,0,0);
   if(id==4)openPage(w,FALSE);
   if(id==5)openPage(w,TRUE);
   if(id==8){
    alerts=!alerts;RegSetKeyValueW(HKEY_CURRENT_USER,PREFS,L"Alerts",REG_DWORD,&alerts,sizeof alerts);
    checkAlert(displayed);
   }
   if((id==6||id==7||(id>=9&&id<=11))&&capable){
    unsigned char packet[61]={9,'S','C','W',(unsigned char)(id==6?10:id==7?3:id==9?7:id==10?8:6)};
    if(!HidD_SetFeature(device,packet,sizeof packet))MessageBoxW(w,txt(L"Command failed. Check firmware 1.3.1.",L"Opdracht mislukt. Controleer firmware 1.3.1."),NAME,MB_ICONWARNING);
   }
   if(id==1)refresh();if(id==2)toggle(w);if(id==3)DestroyWindow(w);
  }return 0;
 case WM_DESTROY:if(device!=INVALID_HANDLE_VALUE)CloseHandle(device);Shell_NotifyIconW(NIM_DELETE,&ni);if(ni.hIcon)DestroyIcon(ni.hIcon);PostQuitMessage(0);return 0;
 }
 return DefWindowProcW(w,m,wp,lp);
}
int WINAPI wWinMain(HINSTANCE h,HINSTANCE prev,LPWSTR cmd,int show){
 HANDLE lock=CreateMutexW(NULL,FALSE,L"Local\\SCWBattery1");
 if(!lock||GetLastError()==ERROR_ALREADY_EXISTS)return 0;
 DWORD bytes=sizeof alerts;RegGetValueW(HKEY_CURRENT_USER,PREFS,L"Alerts",RRF_RT_REG_DWORD,NULL,&alerts,&bytes);
 nl=wcsstr(cmd,L"nl")!=NULL;
 WNDCLASSW c={.hInstance=h,.lpszClassName=CLASS,.lpfnWndProc=proc};
 if(!RegisterClassW(&c))return 1;
 HWND w=CreateWindowExW(0,CLASS,NAME,0,0,0,0,0,NULL,NULL,h,NULL);
 if(!w)return 1;
 taskbar=RegisterWindowMessageW(L"TaskbarCreated");
 ni.cbSize=sizeof(ni);ni.hWnd=w;ni.uID=1;ni.uCallbackMessage=TRAY;ni.uFlags=NIF_MESSAGE|NIF_TIP|NIF_ICON;
 refresh();
 MSG msg;while(GetMessageW(&msg,NULL,0,0)>0){TranslateMessage(&msg);DispatchMessageW(&msg);}
 CloseHandle(lock);return 0;
}
