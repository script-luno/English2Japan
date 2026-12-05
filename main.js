document.getElementById("ver").textContent = "ver0.0.11";//バージョン 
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

const translationlist = {
  async listhonnyaku(lists,webURL){
    let key = Object.keys(lists);
    let newlist = {};
    let deta = {};
    for(let i=0;i<(Math.floor(key.length/50));i+=50){
      deta ={};
      for (let index = 0; index < 50; index++) {
        deta.push(lists[(key[index])][0]);
      };
      newlist={...newlist,...await honnyaku(deta,webURL)};
    };
    if (!(0==key%50)) {
      deta =[];
      for (let index = 50*Math.floor(key.length/50); index < key.length; index++) {
        console.log(lists[(key[index])][0]);
        deta.push(lists[(key[index])][0]);
        console.log(deta);
      };
      newlist={...newlist,...await honnyaku(deta,webURL)};
    };
    return newlist;
  },
  async list(jsonText,webURL){
    let json = (JSON.parse(jsonText));
    let targets = json["targets"];
    let lists = [];
    console.log(targets);
    for(let sprite=0;sprite<targets.length;sprite++){
      console.log(targets[sprite]["lists"]);
      console.log(Object.keys(targets[sprite]["lists"]));
      lists.push(await this.listhonnyaku(targets[sprite]["lists"],webURL));
    };
    return lists;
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
    let jsonText = await zipContent.files[jsonPath].async("text");
    console.log(jsonText);
    console.log("project.json の抽出が完了しました（データサイズ: " + jsonText.length + "文字）");
    console.log("翻訳結果",await translationlist.list(jsonText,webURL));
    console.log("上記のデータをjsonに割り当てます");
  } catch (error) {
      console.error("ZIPの読み込みに失敗しました:", error);
      alert("ZIPファイルの解析中にエラーが発生しました。");
  };
});