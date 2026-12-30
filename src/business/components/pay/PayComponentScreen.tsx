import React, { Component } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { WebView } from 'react-native-webview';

import { ApiService } from 'core/api/ApiService';
import { ColorTheme } from 'core/theme/Colors';


interface stateModel {
    url?: string;
    showPayment?: boolean;
}
interface propModel {
    phoneNumber: boolean;
    emailId?: boolean;
    billAmount: boolean;
    accountId: boolean;
    billNumber: boolean;
}
export class PayComponentScreen extends Component<
    propModel,
    stateModel
    > {
    apiService: ApiService;
    webref: any;

    constructor(props: any) {
        super(props)
        this.apiService = new ApiService()
    }


    componentDidMount() {
        this.getPaymentOption()
    }

    render() {
        return this.renderScreen()
    }

    protected setupData(): void {
        this.setState({ showPayment: true })
    }

    protected renderScreen(): React.ReactNode {
        return <View style={{ flex: 1, width: '100%' }}>
            {this.state.showPayment ? this.showPaymentButton() : this.renderPaymentView()}
        </View>
    }

    private renderPaymentView(): React.ReactNode {
        const run = `
        setTimeout(function() { 
            if(document.URL.indexOf("BillDeskPaymentResponse") != -1){
               window.ReactNativeWebView.postMessage(document.body.innerText)
            } 
        }, 500);        
        true;
      `;

        return <WebView
            ref={(r) => (this.webref = r)}
            source={{ uri: this.state.url as any }}
            startInLoadingState={true}
            onNavigationStateChange={(navState) => {
            }}

            onMessage={(event) => {
                const url = event.nativeEvent.data
                if (url) {
                    const urlString = url.split('|')
                }
            }}

            renderLoading={() => (
                <ActivityIndicator
                    color={ColorTheme.BLUE}
                    size='large'
                    style={{ flex: 1 }}
                />
            )}
            injectedJavaScript={run}
        />
    }

    private showPaymentButton(): React.ReactNode {
        return <View>
            <Text>Loading...</Text>
        </View>
    }

    private getPaymentOption() {
        this.apiService.post('BillDeskPaymentRequest', {
            "usermobileno": this.props.phoneNumber,
            "useremailid": this.props.emailId,
            "trxamount": this.props.billAmount,
            "ref_accountid": this.props.accountId,
            "billno": this.props.billNumber
        }).then((response: any) => {
            this.setState({
                showPayment: false,
                url: response.requrl || ('https://pgi.billdesk.com/pgidsk/PGIMerchantPayment?msg=' + response.finalmessage)

            })
        })
    }

}