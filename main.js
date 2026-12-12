document.getElementById("ver").textContent = "ver0.1.4";//バージョン 
const copyBtn = document.getElementById("copyBtn");
copyBtn.addEventListener('click', function() {
    // バッククォート( ` )で囲むと、中の改行がそのまま保持されます
    const codeText = `function doPost(e) {
  try {
    // ブラウザから送られてきたJSON文字列を配列に復元
    const words = JSON.parse(e.postData.contents);
    
    // 1つずつ順番に翻訳（記号崩れが絶対に起きない）
    const translated = words.map(word => {
      if (!word || typeof word !== 'string') return word;
      try {
        return LanguageApp.translate(word, 'en', 'ja');
      } catch (err) {
        return word;
      }
    });

    // JSON形式で結果を返す
    return ContentService
      .createTextOutput(JSON.stringify(translated))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // 想定外のエラーが起きてもJSONで返す（CORSエラー化を防ぐ）
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
`;

    navigator.clipboard.writeText(codeText).then(function() {
        alert('コードをコピーしました！');
    });
});

async function honnyaku(array,webURL){
  const gasUrl = webURL;
  console.log("英語のリスト名",array,`を、${webURL}に通信します`);
  try {
    // await をつけて通信が終わるのを待つ
    const response = await fetch(gasUrl, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain"
    },
      body: JSON.stringify(array),
      redirect: "follow"
    });
    const translatedWords = await response.json();
    return translatedWords; // これが honnyaku 関数の返り値になる！
  } catch (error) {
    console.error("エラー:", error);
    return `Error: ${error}`;
  };
};

function juuhuku(array){
  //同じスプライト内の重複チェックと、ステージのリストとの重複チェックが必要
  let ret = [];//戻り値
  let deta = [];//重複チェック用
  let sprite = [];//そのスプライトの配列を入れる
  let toosi = 0;//通し番号
  deta = [];
  sprite=array[0];
  for (let index = 0; index < sprite.length; index++) {
    if(new Set(sprite[index]).isDisjointFrom(new Set(deta))){
      deta.push(sprite[index]);
    } else {
      deta.push(`${sprite[index]}・${toosi}`);
      sprite[index] = `${sprite[index]}・${toosi}`;
      toosi++;
    };
  };
  const stage = sprite;
  ret.push(sprite);
  for(let i=1;i<array.length;i++){
    deta = [];
    sprite=array[i];
    for (let index = 0; index < sprite.length; index++) {
      if(new Set(sprite[index]).isDisjointFrom(new Set([...deta,...stage]))){
        deta.push(sprite[index]);
      } else {
        deta.push(`${sprite[index]}・${toosi}`);
        sprite[index] = `${sprite[index]}・${toosi}`;
        toosi++;
      };
    };
    ret.push(sprite);
  };
  return ret;
};
function teigijuuhuku(array){
  //ステージとスプライトを分ける必要なし
  let ret = [];
  let deta = [];
  let sprite = [];
  let toosi = 0;
  for (let i = 0; i < array.length; i++) {
    sprite = array[i];
    for (let index = 0; index < array.length; index++) {
      if(new Set(sprite[index]).isDisjointFrom(new Set(deta))){
        deta.push(sprite[index]);
      }else{
        deta.push(`${sprite[index]}・${toosi}`);
        sprite[index] = `${sprite[index]}・${toosi}`;
        toosi++;
      };
    }; 
    ret.push(sprite);
  };
  return ret;
};

const translationlist = {
  async listhonnyaku(lists,webURL){
    let key = Object.keys(lists);
    let newlist = {};
    let deta = {};
    for(let i=0;i<(Math.floor(key.length/50));i+=50){
      deta =[];
      for (let index = i*50;index < (i*50)+50;index++) {
        deta.push(lists[(key[index])][0]);
      };
      newlist={...newlist,...await honnyaku(deta,webURL)};
    };
    if (!(0==key%50)) {
      deta =[];
      for (let index = 50*Math.floor(key.length/50); index < key.length; index++) {
        deta.push(lists[(key[index])][0]);
      };
      newlist={...newlist,...await honnyaku(deta,webURL)};
    };
    return newlist;
  },
  async list(jsonText,webURL){
    let json = jsonText;
    let targets = json["targets"];
    let lists = [];
    for(let sprite=0;sprite<targets.length;sprite++){
      lists.push(await this.listhonnyaku(targets[sprite]["lists"],webURL));
    };
    return lists;
  },
  listset(deta,jsonText){
    let json = jsonText["targets"];
    let lists = [];
    let key = [];
    let detas = [];
    for (let index = 0; index < json.length; index++){
      lists=json[index]["lists"];
      key=Object.keys(lists);
      detas=deta[index];
      for (let i = 0; i < key.length; i++) {
        lists[key[i]][0] = detas[i];
        console.log(detas[i]);
      };
      json[index]["lists"] = lists;
    };
    let jsonreturn = jsonText;
    jsonreturn["targets"] = json;
    return jsonreturn;
  }
};

const translationteigi = {
  async teigihonnyaku(blocks,webURL){    
    let key = Object.keys(blocks);
    let newteigi = [];
    let deta = [];
    console.log(key);
    for (let index = 0; index < key.length; index++) {
      if("procedures_call"==blocks[key[index]]["opcode"]){
        console.log("ブロック定義発見");
        deta.push((blocks[key[index]]["mutation"]["proccode"]));
      };
    };
    for (let index = 0; index < Math.floor(deta.length/50); index+=50) {
      newteigi=[...newteigi,...await honnyaku(deta.slice(index,index+50),webURL)];
    };
    if(0<(deta.length%50)){
      newteigi=[...newteigi,...await honnyaku(deta.slice(Math.floor(deta.length/50)*50,key.length),webURL)];
    };
    return newteigi;
  },
  async teigi(json,webURL){
    let targets = json;
    let teigis = [];
    for (let index = 0; index < targets.length; index++) {
      teigis.push(await this.teigihonnyaku(targets[index]["blocks"],webURL));
    };
    return teigis;
  },
  teigiset(moto,deta,hjson) {
    let sprite = [];
    let json = hjson
    for(let i = 0;i<deta.length;i++){
      sprite = json[i];
      for (let index = 0; index < array.length; index++) {
        switch(sprite[index]["opcode"]){
          case "procedures_call":
            break;
        };
      };
    };
  }
};

const fileInput = document.getElementById('fileInput');
fileInput.addEventListener('change', async function(event) {
  const webURL = document.getElementById("webURL").value;
  if(webURL==""){
    alert("URLが空欄になっています");
    return;
  };
  const file = event.target.files[0];
  if (!file) return;
  try {
    const zip = new JSZip();
    const zipContent = await zip.loadAsync(file);
    let jsonPath = null;
    for (let filename in zipContent.files) {
      if (filename.endsWith('project.json')) {
        jsonPath = filename;
          break;
      };
    };
    if (!jsonPath) {
        alert("エラー: ZIPファイルの中に 'project.json' が見つかりませんでした。");
        return;
    };
    let jsonText = JSON.parse(await zipContent.files[jsonPath].async("text"));
    console.log("project.json の抽出が完了しました（データサイズ: " + jsonText.length + "文字）");
    let honnyakukekka = await translationlist.list(jsonText,webURL);
    console.log("翻訳結果",honnyakukekka);
    console.log("上記のデータの重複チェックをします");
    honnyakukekka = juuhuku(honnyakukekka);
    console.log("重複しているデータに通し番号を付けました");
    console.log("jsonを書き換えます");
    honnyakukekka = translationlist.listset(honnyakukekka,jsonText);
    console.log("書き換え完了",honnyakukekka);
    console.log("ファイルに保存します");
    const newJsonText = JSON.stringify(honnyakukekka);
    console.log(newJsonText);
    zipContent.file(jsonPath, newJsonText);
    // 2. ZIPデータ（Blob）として生成する
    const newZipBlob = await zipContent.generateAsync({ type: "blob" });
    // 3. 拡張子を .sb3 にしてダウンロードさせる
    const downloadUrl = URL.createObjectURL(newZipBlob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    // ファイル名を調整（元が .zip なら .sb3 に置き換え、なければ .sb3 を追加）
    let outputName = file.name;
    if (outputName.toLowerCase().endsWith('.zip')) {
      outputName = outputName.slice(0, -4) + '.sb3';
    } else if (!outputName.toLowerCase().endsWith('.sb3')) {
      outputName += '.sb3';
    };
    a.download = "En2Javer_" + outputName;
    a.click();
    // メモリ解放
    URL.revokeObjectURL(downloadUrl);
  } catch (error) {
      console.error("ZIPの読み込みに失敗しました:", error);
      alert("ZIPファイルの解析中にエラーが発生しました。");
  };
});


const procedures_prototype = document.getElementById('procedures_prototype');
procedures_prototype.addEventListener('change', async function(event) {
  const webURL = document.getElementById("webURL").value;
  if(webURL==""){
    alert("URLが空欄になっています");
    return;
  };
  const file = event.target.files[0];
  if (!file) return;
  try {
    const zip = new JSZip();
    const zipContent = await zip.loadAsync(file);
    let jsonPath = null;
    for (let filename in zipContent.files) {
      if (filename.endsWith('project.json')) {
        jsonPath = filename;
          break;
      };
    };
    if (!jsonPath) {
        alert("エラー: ZIPファイルの中に 'project.json' が見つかりませんでした。");
        return;
    };
    let jsonText = (JSON.parse(await zipContent.files[jsonPath].async("text")))["targets"];
    console.log("project.json の抽出が完了しました（データサイズ: " + jsonText.length + "文字）");
    console.log(jsonText);
    
    let honnyakukekka = await translationteigi.teigi(jsonText,webURL);
    console.log("翻訳結果",honnyakukekka);
    console.log("上記のデータの重複チェックをします。");
    honnyakukekka = teigijuuhuku(honnyakukekka);
    console.log("通し番号を付けました！",honnyakukekka);
    console.log("jsonを書き換え");
  } catch (error) {
      console.error("ZIPの読み込みに失敗しました:", error);
      alert("ZIPファイルの解析中にエラーが発生しました。");
  };
});
