// Duckstream bölüm üreticisi: tek çözümlü tahtalar.
// g++ -O3 -march=native -o gen tools/gen.cpp && ./gen <n> <renk> <kaya> <adet> <tohum>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <random>
#include <set>
#include <string>
#include <vector>
using namespace std;
static mt19937_64 rng;
static int ri(int n){return rng()%n;}
int N,C; vector<int> nb[100];
void neighbours(){for(int c=0;c<C;c++){nb[c].clear();int x=c%N,y=c/N;if(x)nb[c].push_back(c-1);if(x<N-1)nb[c].push_back(c+1);if(y)nb[c].push_back(c-N);if(y<N-1)nb[c].push_back(c+N);}}
// rastgele Hamilton yolu ("backbite")
vector<int> ham(){vector<int>p;for(int y=0;y<N;y++)for(int x=0;x<N;x++)p.push_back(y*N+(y%2?N-1-x:x));
  for(int i=0;i<C*12;i++){if(ri(2))reverse(p.begin(),p.end());int e=p.back(),prev=p[p.size()-2];vector<int>o;for(int d:nb[e])if(d!=prev)o.push_back(d);if(o.empty())continue;int t=o[ri(o.size())];auto k=find(p.begin(),p.end(),t);reverse(k+1,p.end());}
  return p;}
struct Solver{
  int g[100];vector<pair<int,int>>E;int K,sol;long nodes,limit;
  // boş hücreler: çıkmaz yok, her boş bölge bekleyen bir renge ait, her bekleyen rengin iki ucu bağlanabilir
  bool ok(int i,int h){
    for(int c=0;c<C;c++)if(g[c]==-1){int f=0;for(int d:nb[c]){if(g[d]==-1||d==h||d==E[i].second){f++;continue;}for(int j=i+1;j<K;j++)if(E[j].first==d||E[j].second==d){f++;break;}}if(f<2)return false;}
    int comp[100];for(int c=0;c<C;c++)comp[c]=-1;int nc=0,st[100];
    for(int c=0;c<C;c++)if(g[c]==-1&&comp[c]<0){int sp=0;st[sp++]=c;comp[c]=nc;while(sp){int a=st[--sp];for(int d:nb[a])if(g[d]==-1&&comp[d]<0){comp[d]=nc;st[sp++]=d;}}nc++;}
    bool used[100]={0};
    for(int j=i;j<K;j++){int a=(j==i)?h:E[j].first,b=E[j].second;bool conn=false;
      for(int x:nb[a])if(x==b)conn=true;
      for(int x:nb[a])if(g[x]==-1)for(int y:nb[b])if(g[y]==-1&&comp[x]==comp[y]){conn=true;used[comp[x]]=true;}
      if(!conn)return false;}
    for(int k=0;k<nc;k++)if(!used[k])return false;
    return true;}
  void go(int i,int h){
    if(sol>1||nodes>limit)return;nodes++;
    for(int d:nb[h]){
      if(d==E[i].second){if(i+1==K){bool full=true;for(int c=0;c<C;c++)if(g[c]==-1){full=false;break;}if(full)sol++;}else if(ok(i+1,E[i+1].first))go(i+1,E[i+1].first);}
      else if(g[d]==-1){g[d]=i;if(ok(i,d))go(i,d);g[d]=-1;}
      if(sol>1)return;
    }}
  // 0: çözümsüz, 1: tek, 2: çok, -1: bilinmiyor
  int count(const vector<int>&rocks,const vector<vector<int>>&ps,long lim){
    K=ps.size();E.clear();for(int c=0;c<C;c++)g[c]=-1;for(int r:rocks)g[r]=99;for(int i=0;i<K;i++){E.push_back({ps[i].front(),ps[i].back()});g[ps[i].front()]=i;g[ps[i].back()]=i;}
    sol=0;nodes=0;limit=lim;go(0,E[0].first);return nodes>limit?-1:sol;}
};
int main(int argc,char**argv){
  if(argc<6){fprintf(stderr,"kullanim: gen n renk kaya adet tohum\n");return 1;}
  N=atoi(argv[1]);C=N*N;int k=atoi(argv[2]),rk=atoi(argv[3]),want=atoi(argv[4]);rng.seed(strtoull(argv[5],0,10));neighbours();
  set<string>seen;Solver S;int got=0;
  for(long t=0;got<want&&t<20000000;t++){
    vector<int>p=ham();int L=p.size();set<int>cuts;while((int)cuts.size()<k-1)cuts.insert(3+ri(L-5));
    vector<vector<int>>ps;int a=0;for(int c:cuts){ps.emplace_back(p.begin()+a,p.begin()+c);a=c;}ps.emplace_back(p.begin()+a,p.end());
    vector<int>rocks;for(int r=0;r<rk;r++){auto&q=ps[ri(k)];if(q.size()<2){break;}if(ri(2)){rocks.push_back(q.front());q.erase(q.begin());}else{rocks.push_back(q.back());q.pop_back();}}
    bool bad=(int)rocks.size()!=rk;for(auto&q:ps)if(q.size()<3||(int)q.size()>N*3)bad=true;if(bad)continue;
    int touch=0;for(auto&q:ps)for(size_t i=0;i<q.size();i++)for(size_t j=i+2;j<q.size();j++)for(int d:nb[q[i]])if(d==q[j])touch++;
    if(touch>(N>=8?1:max(0,N-5)))continue;
    if(S.count(rocks,ps,N>=8?1500000:400000)!=1)continue;
    long hard=S.nodes;
    for(auto&q:ps)if(ri(2))reverse(q.begin(),q.end());shuffle(ps.begin(),ps.end(),rng);
    string j="{\"n\":"+to_string(N)+",\"r\":[";for(size_t i=0;i<rocks.size();i++)j+=(i?",":"")+to_string(rocks[i]);j+="],\"p\":[";
    for(size_t i=0;i<ps.size();i++){j+=(i?",[":"[");for(size_t m=0;m<ps[i].size();m++)j+=(m?",":"")+to_string(ps[i][m]);j+="]";}j+="]}";
    if(!seen.insert(j).second)continue;
    printf("%ld\t%s\n",hard,j.c_str());fflush(stdout);got++;
  }
  return 0;}
