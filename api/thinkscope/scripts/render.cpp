// Offline turntable generator. g++ -O3 -fopenmp model.cpp -lwebp -o /tmp/render
#include <cmath>
#include <cstdio>
#include <algorithm>
#include <vector>
#include <webp/encode.h>
using namespace std;
struct V{double x,y,z;V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};} V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}V operator*(double s)const{return{x*s,y*s,z*s};}double dot(V a){return x*a.x+y*a.y+z*a.z;}V cross(V a){return{y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}V unit(){return *this*(1/sqrt(dot(*this)+1e-15));}};
const int W=1600,H=1200;
const double pi=M_PI;
V pink{197,53,161},dark{46,45,51},steel{163,161,175},orange{245,137,47},black{17,15,24},white{243,239,232};
struct Scene{
bool exploded;double a;V right,up,eye;
vector<float> depth=vector<float>(W*H,-5000);
vector<V> rgb=vector<V>(W*H);
V project(V p){p.z-=exploded?5.16:2.82;if(exploded)p=p*.627;return{800+156*p.dot(right),600-156*p.dot(up),156*p.dot(eye)};}
void tri(V A,V B,V C,V color){
V n=(B-A).cross(C-A).unit();if(n.dot(eye)<0)n=n*-1;
V l=(eye*.65+up*.85-right*.72).unit();
double spec=pow(max(0.,n.dot((l+eye).unit())),22);
color=color*(.64+.43*max(0.,n.dot(l))+.09*n.z)+white*(.18*spec+.09*pow(1-abs(n.dot(eye)),4)+.055*max(0.,n.dot(right)));
A=project(A);B=project(B);C=project(C);
V u=B-A,v=C-A;double det=u.x*v.y-v.x*u.y;if(abs(det)<1e-7)return;
int x0=max(0,int(min({A.x,B.x,C.x}))),x1=min(W-1,int(max({A.x,B.x,C.x})));
for(int y=max(0,int(min({A.y,B.y,C.y})));y<=min(H-1,int(max({A.y,B.y,C.y})));y++)for(int x=x0;x<=x1;x++){
double s=((x-A.x)*v.y-(y-A.y)*v.x)/det,t=((y-A.y)*u.x-(x-A.x)*u.y)/det;
if(s<0||t<0||s+t>1)continue;
double z=A.z+s*u.z+t*v.z;int i=y*W+x;if(depth[i]<z){depth[i]=z;rgb[i]=color;}
}}
void solid(V p,V axis,double h,double w,double d,double r,V col,int teeth=0){
V z=axis.unit(),x=abs(z.x)>.95?V{0,1,0}:V{1,0,0},y=z.cross(x).unit();x=y.cross(z);
double b=min({.035,h*.22,r*.5});int N=teeth?teeth*4:64;
auto point=[&](int i,int k){double f=2*pi*i/N,t=teeth?f:pi/2*(i/16+(i%16)/15.);double R=r-((k==0||k==3)?b:0)+(teeth&&(i%4==1||i%4==2)?.075:0);
return p+x*((i<N/4||i>=3*N/4?1:-1)*(w/2-r)+R*cos(t))+y*((i<N/2?1:-1)*(d/2-r)+R*sin(t))+z*(k==0?0:k==1?b:k==2?h-b:h);};
for(int i=0;i<N;i++){int j=(i+1)%N;for(int k=0;k<3;k++){V A=point(i,k),B=point(j,k),C=point(j,k+1),D=point(i,k+1);tri(A,B,C,col);tri(A,C,D,col);}tri(p,point(i,0),point(j,0),col);tri(p+z*h,point(i,3),point(j,3),col);}
}
void box(double x,double y,double z,double w,double d,double h,V c,double r=.08){solid({x,y,z},{0,0,1},h,w,d,r,c);}
void cyl(double x,double y,double z,double r,double h,V c,int t=0){solid({x,y,z},{0,0,1},h,2*r,2*r,r,c,t);}
void bolt(double x,double y,double z){cyl(x,y,z,.083,.055,steel);cyl(x,y,z+.055,.04,.006,black);}
// Extrude an irregular profile in XY or YZ.
void plate(vector<V> p,V delta,V c){
 V mid{};for(auto v:p)mid=mid+v*(1./p.size());
 for(int i=0;i<(int)p.size();i++){
 V a=p[i],b=p[(i+1)%p.size()];
 tri(a,b,mid,c);tri(a+delta,b+delta,mid+delta,c);
 tri(a,b,b+delta,c);tri(a,a+delta,b+delta,c);}
}
void ring(double z,double h,double inner,double radius,V color,int n=64){
 for(int j=0;j<n;j++){
 double a=(j+.5)*2*pi/n,b=a+2*pi/n;
 auto p=[&](double t,double r){return V{r*cos(t),r*sin(t)-.72,z};};
 plate({p(a,inner),p(a,radius),p(b,radius),p(b,inner)},V{0,0,h},color);}
}
void draw(int frame){
bool parts=frame>=72;exploded=parts;
a=1.03+(frame%72)*pi/36;right={cos(a),sin(a),0};eye={sin(a)*.981,-cos(a)*.981,.194};up=eye.cross(right);
double d=parts?1.:0.;
vector<V> footprint={{-1.66,-1.09,0},{-1.05,-1.85,0},{1.05,-1.85,0},{1.66,-1.09,0},{1.97,.76,0},{.82,1.97,0},{-.82,1.97,0},{-1.97,.76,0}};
plate(footprint,{0,0,.51},dark);
for(auto &p:footprint){p.z=.51;p.x*=1.012;p.y*=1.012;}
plate(footprint,{0,0,.55},dark);
for(auto &p:footprint){p.z=1.06;p.x*=.96;p.y*=.96;}
plate(footprint,{0,0,.035},black);
box(0,-.62,1.1,.64,.67,.07,{56,86,72});
cyl(0,-.72,1.16,.31,1.21,black);
cyl(0,-.72,2.31,.33,.1,dark);
double body=.69*d;
cyl(0,-.72,2.4+2.53*d,.306,.16,steel);
cyl(0,-.72,2.56+2.53*d,.27,.76,steel);
cyl(0,-.72,3.28+2.53*d,.22,.09,steel);
cyl(0,-.72,3.37+2.53*d,.17,.06,black);
for(int s:{-1,1}){
 double x=1.69*s;
 // Side actuator arms and the triangulated flexures at the back of the stage.
 plate({{.67*s,-1.23,1.08+body},{1.04*s,-1.23,1.08+body},{1.84*s,.58,1.08+body},{1.42*s,.78,1.08+body}}, {0,0,.5},pink);
 plate({{.78*s,.20,1.44+body},{.78*s,.34,3.29+body},{.78*s,.55,3.33+body},{.78*s,1.17,1.42+body}},{s*.16,0,0},pink);
 for(double yy:{-1.46,-.71,.05}){
 double xx=yy==-.71?1.055:.73;
 box(s*xx,yy,1.1+body,.16,.18,2.32,pink,.035);
 box(s*(xx+.1),yy,1.1+body,.05,.21,.32,pink);
 }
 for(int k=0;k<4;k++)box(s*.48,-1.485,1.94+body+k*.38,.52,.04,.038,pink,.012);
 box(.29*s,-1.54,1.11+body,.135,.15,2.34,pink,.03);
 box(s*1.01,.36,1.38+body,.25,1.06,.26,pink);
 cyl(x,.59,.51,.308,.75,orange);
 cyl(x,.59,1.13+body,.346,1.14,pink);
 cyl(x,.59,2.27+body,.26,.045,dark);
 for(int t:{-1,1}){
 double y=.59+t*.587;
 cyl(x,y,2.15+body,.135,.52,pink);
 cyl(x,y,2.67+body,.066,.006,pink*.49);
 plate({{x-.105,.59,1.58+body},{x-.105,y,2.16+body},{x-.105,y,2.36+body},{x-.105,.59,2.17+body}},{.21,0,0},pink);
 }
 double g=2.316+2.43*d;
 cyl(x,.59,g,.413,.174,orange,28);cyl(x,.59,g+.174,.085,.012,orange*.38);
 cyl(s*1.29,-.65,1.08+body,.125,.09,pink);cyl(s*1.29,-.65,1.17+body,.078,.064,black);
}
ring(1.1+body,.34,.72,1.035,pink,10);
box(0,.61,1.09+body,3.1,.72,.49,pink,.13);
box(0,.77,1.54+body,1.34,.91,1.96,pink,.2);
box(0,1.47,1.08+body,1.16,.56,2.42,pink,.12);
box(0,1.84,1.08+body,.83,.56,.84,pink);
cyl(0,1.86,.61,.31,.52,orange);
V axle{0,.61,.79},p{0,1.986,1.99+1.64*d};
solid(p,axle,.155,.833,.833,.4165,orange,27);
solid(p+axle*.156,axle,.012,.16,.16,.08,orange*.38);
for(int s:{-1,1}){
 box(.566*s,1.41,1.96+body,.21,.67,.96,pink);
 cyl(.534*s,1.42,3.48+body,.089,.136,black);
 box(.509*s,1.75,3.24+body,.17,.02,.06,pink*.5,.01);
}
ring(3.37+body,.2,.73,1.135,pink,8);
double stage=3.57+2.73*d;
ring(stage,.229,.733,1.13,dark,8);
for(int j=0;j<4;j++){
 double t=j*pi/2+pi/4;
 cyl(.917*cos(t),.917*sin(t)-.72,stage+.229+.27*d,.079,.026,black);
 if(parts)cyl(.917*cos(t),.917*sin(t)-.72,stage+.09+.27*d,.032,.15,black);
}
double arm=3.5+d*3.81;
plate({{-.46,.45,arm},{-.46,.19,arm+.46},{-.46,.28,arm+1.68},{-.46,.82,arm+1.68},{-.46,1.11,arm+1.14},{-.46,1.49,arm+.12},{-.46,1.52,arm}},{.92,0,0},dark);
box(0,1.11,arm,1.24,.91,.096,dark);
double head=4.34+4.63*d;
plate({{-.34,-.72,head},{-.34,.58,head},{-.34,.58,head+.845},{-.34,-.72,head+1.22}},{.68,0,0},dark);
cyl(0,-.72,head,.34,1.22,dark);
cyl(0,-.72,head-.255,.269,.265,dark);
cyl(0,-.72,head-.293,.24,.05,black);
cyl(0,-.72,head-.304,.167,.013,steel);
cyl(0,-.72,head+1.22,.094,.003,black);
vector<unsigned char> out(W*H);
for(int y=0;y<H;y+=2)for(int x=0;x<W;x+=2){
V c{};int cnt=0;
for(int j:{0,1,W,W+1}){int i=y*W+x+j;if(depth[i]<-4000)continue;cnt++;double occ=0;
for(int k=1;k<=24;k++){double r=2+.14*k*k;int q=i+int(r*cos(k*2.4))+W*int(r*sin(k*2.4));if(q<0||q>=W*H)continue;double dz=depth[q]-depth[i];if(dz>r*.55)occ+=min(1.,dz/r-.55)*max(0.,1-dz/260);}
double grain=((i*2654435761u)%101-50.)*.084;
c=c+rgb[i]*(1-occ*.034)+V{grain,grain,grain};}
if(cnt){int i=y/2*W*2+x*2;int k=0;for(double t:{c.x,c.y,c.z})out[i+k++]=clamp(t/cnt,0.,255.);out[i+3]=cnt*255/4;}}
uint8_t* data;size_t n=WebPEncodeRGBA(out.data(),W/2,H/2,W*2,87,&data);char name[100];sprintf(name,"public/scope-frames/f_%03d.webp",frame);auto f=fopen(name,"wb");fwrite(data,1,n,f);fclose(f);WebPFree(data);
}};
int main(){
#pragma omp parallel for num_threads(4)
for(int i=0;i<144;i++)Scene().draw(i);}
