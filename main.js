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
        };
        // 3. ファイルをテキストとして読み込みスタート
        reader.readAsText(file);
    };
});

function list(zip) { //リストの翻訳プログラム
};