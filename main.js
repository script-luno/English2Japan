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

const fileInput = document.getElementById('fileInput');
// ファイルが選ばれたときの処理
fileInput.addEventListener('change', function(event) {
    const file = event.target.files[0]; // 選ばれたファイル
    if (file) {
        // 1. ファイルリーダーを用意する
        const reader = new FileReader();
        // 2. 読み込みが終わったあとの動きを決める
        reader.onload = function(e) {
            const fileContent = e.target.result; // これがファイルの中身！ 
            // 画面にポップアップで知らせる
            console.log(`「${file.name}」の中身を読み込みました！`);
            console.log(fileContent);
            list(fileContent);
        };
        // 3. ファイルをテキストとして読み込みスタート
        reader.readAsText(file);
    };
});

async function extractProjectJson(base64ZipData) {
  const zip = new JSZip();

  // Base64文字列としてZIPを読み込む
  // ※「data:application/zip;base64,」などのプレフィックスが付いている場合は除去する
  const cleanBase64 = base64ZipData.replace(/^data:.*?;base64,/, '');
  const loadedZip = await zip.loadAsync(cleanBase64, { base64: true });

  // project.json を検索（サブフォルダ内にある場合も考慮して正規表現で検索）
  const matchedFiles = loadedZip.file(/(^|\/)project\.json$/);

  if (matchedFiles.length === 0) {
    throw new Error('ZIP内に project.json が見つかりませんでした。');
  }

  // 見つかった最初の project.json を文字列として取得し、JSONにパースして返す
  const jsonText = await matchedFiles[0].async('string');
  return JSON.parse(jsonText);
}

/*
  NOTE: もしエラーになったり、中身が Promise {<pending>} になった場合は、
  async と await の書き忘れの可能性大！
*/


async function list(zip) {
  const data = await extractProjectJson(zip);
  console.log("成功"); // 解凍が成功したあとに表示される
  console.log(data);
}
