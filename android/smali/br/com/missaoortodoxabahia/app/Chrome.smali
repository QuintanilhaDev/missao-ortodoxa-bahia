.class public Lbr/com/missaoortodoxabahia/app/Chrome;
.super Landroid/webkit/WebChromeClient;

# Escolha de arquivos: foto do perfil, gravação das aulas, fontes, partituras e áudios.

.field private a:Lbr/com/missaoortodoxabahia/app/MainActivity;

.method public constructor <init>(Lbr/com/missaoortodoxabahia/app/MainActivity;)V
    .locals 0
    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V
    iput-object p1, p0, Lbr/com/missaoortodoxabahia/app/Chrome;->a:Lbr/com/missaoortodoxabahia/app/MainActivity;
    return-void
.end method

.method public onShowFileChooser(Landroid/webkit/WebView;Landroid/webkit/ValueCallback;Landroid/webkit/WebChromeClient$FileChooserParams;)Z
    .locals 3
    iget-object v0, p0, Lbr/com/missaoortodoxabahia/app/Chrome;->a:Lbr/com/missaoortodoxabahia/app/MainActivity;
    iget-object v1, v0, Lbr/com/missaoortodoxabahia/app/MainActivity;->cb:Landroid/webkit/ValueCallback;
    if-eqz v1, :livre
    const/4 v2, 0x0
    invoke-interface {v1, v2}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V
    :livre
    iput-object p2, v0, Lbr/com/missaoortodoxabahia/app/MainActivity;->cb:Landroid/webkit/ValueCallback;
    :try_start_0
    invoke-virtual {p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->createIntent()Landroid/content/Intent;
    move-result-object v1
    const/4 v2, 0x1
    invoke-virtual {v0, v1, v2}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0
    const/4 v1, 0x1
    return v1
    :catch_0
    move-exception v1
    const/4 v1, 0x0
    iput-object v1, v0, Lbr/com/missaoortodoxabahia/app/MainActivity;->cb:Landroid/webkit/ValueCallback;
    return v1
.end method
