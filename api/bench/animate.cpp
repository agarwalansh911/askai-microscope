#include <webp/mux.h>
#include <cstdio>
#include <vector>
int main(){
 auto mux=WebPMuxNew();
 WebPMuxAnimParams params={0,0};
 WebPMuxSetAnimationParams(mux,&params);
 for(int i=0;i<144;i++){
 char path[90];sprintf(path,"assets/frames/f_%03d.webp",i);
 auto f=fopen(path,"rb");if(!f)return 1;
 fseek(f,0,SEEK_END);std::vector<unsigned char> data(ftell(f));rewind(f);
 fread(data.data(),1,data.size(),f);fclose(f);
 WebPMuxFrameInfo frame={};frame.bitstream={data.data(),data.size()};
 frame.id=WEBP_CHUNK_ANMF;frame.blend_method=WEBP_MUX_NO_BLEND;
 frame.duration=i%72==0?900:100;
 if(WebPMuxPushFrame(mux,&frame,1)!=WEBP_MUX_OK)return 2;
 }
 WebPData out={};if(WebPMuxAssemble(mux,&out)!=WEBP_MUX_OK)return 3;
 fwrite(out.bytes,1,out.size,stdout);WebPDataClear(&out);WebPMuxDelete(mux);
}
